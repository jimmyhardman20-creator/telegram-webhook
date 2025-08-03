// একটি Telegram webhook তৈরি করার জন্য Netlify Function-এর কোড
// এই কোডটি Telegram থেকে আসা মেসেজ গ্রহণ করবে এবং একটি নির্দিষ্ট উত্তর পাঠাবে।

const fetch = require('node-fetch');

// এই ফাংশনটি Netlify Function হিসেবে কাজ করবে
exports.handler = async (event, context) => {
  try {
    // শুধুমাত্র POST অনুরোধ গ্রহণ করা হবে, কারণ Telegram webhook POST ব্যবহার করে
    if (event.httpMethod !== 'POST') {
      return { statusCode: 405, body: 'Method Not Allowed' };
    }

    const { body } = event;
    const update = JSON.parse(body);

    // Telegram থেকে আসা মেসেজ অবজেক্ট
    const message = update.message;

    // যদি মেসেজ না থাকে, তাহলে ফাংশন থেকে বেরিয়ে যাওয়া
    if (!message) {
      return { statusCode: 200, body: 'No message received' };
    }

    // Bot Token এবং Chat ID environment variable থেকে নেওয়া
    const BOT_TOKEN = process.env.BOT_TOKEN;

    // যদি BOT_TOKEN সেট করা না থাকে, তাহলে এরর দেখানো
    if (!BOT_TOKEN) {
      console.error('BOT_TOKEN is not set in environment variables');
      return { statusCode: 500, body: 'Internal Server Error' };
    }

    const chatId = message.chat.id;
    const text = message.text;

    console.log(`Received message from chat ID ${chatId}: ${text}`);

    // ব্যবহারকারীকে ফিরতি মেসেজ পাঠানোর জন্য একটি উত্তর তৈরি করা
    const replyText = `আপনি বলেছেন: "${text}"। আমি আপনার মেসেজ পেয়েছি।`;

    // Telegram API-কে মেসেজ পাঠানোর জন্য URL তৈরি করা
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: replyText,
      }),
    });

    if (response.ok) {
      console.log('Reply message sent successfully');
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true }),
      };
    } else {
      const errorText = await response.text();
      console.error('Failed to send message:', errorText);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to send message' }),
      };
    }
  } catch (error) {
    console.error('An error occurred:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};
