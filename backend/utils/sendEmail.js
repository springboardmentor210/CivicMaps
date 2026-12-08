const sendResetCode = async (email, code) => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Email service is not configured.');
  }
  console.log(`Password reset code for ${email}: ${code}`);
};

module.exports = { sendResetCode };