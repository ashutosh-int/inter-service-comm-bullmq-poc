const { producer } = require('./redisHelper');

async function sendMessageToB() {
    try {
        await producer({
            from: 'A',
            msg: 'Hello from A - sent via sendMessage!',
            timestamp: new Date().toISOString(),
        });

        console.log('Message sent to Service B successfully!');
    } catch (error) {
        console.error('Error sending message:', error.message);
    } finally {
        process.exit(0);
    }
}

// Run the function
sendMessageToB().catch(console.error);
