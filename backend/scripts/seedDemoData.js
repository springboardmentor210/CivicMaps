// Seed a small, repeatable set of CivicMaps demo records.
// Run from the backend folder: node scripts/seedDemoData.js
// This script never deletes existing users or reports.

require('dotenv').config();

const dns = require('node:dns');
const mongoose = require('mongoose');

const User = require('../models/User');
const Report = require('../models/Report');
const Notification = require('../models/Notification');

const DEMO_EMAIL = process.env.DEMO_EMAIL;
const HOURS = 60 * 60 * 1000;

const demoReports = [
  {
    key: 'jaydev-vihar-pothole',
    title: 'Large pothole',
    description:
      'A large pothole has formed on the road near Jaydev Vihar Square. It may cause difficulty for two-wheelers and vehicles, especially during rain. DEMONSTRATION SAMPLE — this is not a verified civic complaint. The reference photos are illustrative and were not taken at this Bhubaneswar location.',
    category: 'Roads & Potholes',
    status: 'Pending',
    address: 'Near Jaydev Vihar Square, Bhubaneswar, Odisha',
    latitude: 20.2967,
    longitude: 85.8185,
    ageHours: 8,
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Potholes.jpg',
        storageKey: null,
        provider: 'external-demo',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/c/c0/Pothole_om_a_road.jpg',
        storageKey: null,
        provider: 'external-demo',
      },
    ],
    notification: {
      title: 'Your pothole report has been received',
      message:
        'Your demonstration report near Jaydev Vihar Square is now recorded with Pending status.',
      read: false,
      ageHours: 7,
    },
  },
  {
    key: 'patia-streetlight',
    title: 'Damaged streetlight',
    description:
      'A damaged streetlight pole has been reported near Patia Station Road. The area may have reduced visibility after sunset. DEMONSTRATION SAMPLE — this is not a verified civic complaint. The reference photos are illustrative and were taken outside Bhubaneswar.',
    category: 'Street Lighting',
    status: 'In Progress',
    address: 'Near Patia Station Road, Patia, Bhubaneswar, Odisha',
    latitude: 20.3537,
    longitude: 85.8192,
    ageHours: 30,
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/9/90/Damaged_public_street_light%2C_Feijenoord%2C_Rotterdam_%282021%29_05.jpg',
        storageKey: null,
        provider: 'external-demo',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Damaged_public_street_light%2C_Feijenoord%2C_Rotterdam_%282021%29_06.jpg',
        storageKey: null,
        provider: 'external-demo',
      },
    ],
    notification: {
      title: 'Your streetlight report is in progress',
      message:
        'The demonstration streetlight report near Patia Station Road has been moved to In Progress.',
      read: false,
      ageHours: 5,
    },
  },
  {
    key: 'kiit-square-waste',
    title: 'Garbage accumulation',
    description:
      'A pile of mixed waste has accumulated beside the roadside near KIIT Square. It may affect cleanliness and create an unpleasant environment for nearby residents. DEMONSTRATION SAMPLE — this is not a verified civic complaint. The reference photos are illustrative and were not taken at this Bhubaneswar location.',
    category: 'Waste & Sanitation',
    status: 'Resolved',
    address: 'Near KIIT Square, Patia, Bhubaneswar, Odisha',
    latitude: 20.3543,
    longitude: 85.8270,
    ageHours: 96,
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Roadside_trash_pile.jpg',
        storageKey: null,
        provider: 'external-demo',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Solid_waste_along_road_side.jpg',
        storageKey: null,
        provider: 'external-demo',
      },
    ],
    notification: {
      title: 'Your waste-management report has been resolved',
      message:
        'The demonstration report near KIIT Square is marked Resolved.',
      read: true,
      ageHours: 72,
    },
  },
];

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Check backend/.env.');
  }

  if (!DEMO_EMAIL) {
    throw new Error('DEMO_EMAIL is missing. Add it to backend/.env.');
  }

  if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(','));
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB.');

  const user = await User.findOne({ email: DEMO_EMAIL.toLowerCase() });

  if (!user) {
    throw new Error(
      `No CivicMaps account found for ${DEMO_EMAIL}. Sign in/register with this account first, then rerun this script.`
    );
  }

  console.log(`Using demo account: ${user.email}`);

  let createdReports = 0;
  let existingReports = 0;
  let createdNotifications = 0;

  for (const item of demoReports) {
    const reportData = {
      user: user._id,
      title: item.title,
      description: item.description,
      category: item.category,
      images: item.images,
      latitude: item.latitude,
      longitude: item.longitude,
      address: item.address,
      status: item.status,
    };

    let report = await Report.findOne({
      user: user._id,
      title: item.title,
    });

    if (!report) {
      report = await Report.create({
        ...reportData,
        createdAt: new Date(Date.now() - item.ageHours * HOURS),
        updatedAt: new Date(Date.now() - item.ageHours * HOURS),
      });
      createdReports += 1;
      console.log(`Created report: ${item.title}`);
    } else {
      existingReports += 1;
      console.log(`Already exists; left unchanged: ${item.title}`);
    }

    const notificationExists = await Notification.exists({
      user: user._id,
      report: report._id,
      title: item.notification.title,
    });

    if (!notificationExists) {
      await Notification.create({
        user: user._id,
        report: report._id,
        title: item.notification.title,
        message: item.notification.message,
        read: item.notification.read,
        createdAt: new Date(Date.now() - item.notification.ageHours * HOURS),
        updatedAt: new Date(Date.now() - item.notification.ageHours * HOURS),
      });
      createdNotifications += 1;
      console.log(`Created notification: ${item.notification.title}`);
    }
  }

  console.log('\nDemo data seeding completed.');
  console.log(`New reports: ${createdReports}`);
  console.log(`Existing reports skipped: ${existingReports}`);
  console.log(`New notifications: ${createdNotifications}`);
  console.log('No existing users or reports were deleted.');
}

main()
  .catch((error) => {
    console.error('\nDemo data seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
