const { consumerWorker } = require('./redisHelper');

console.log('[Service A] Starting...');

(async () => {
    try {
        await consumerWorker.run();
    } catch (error) {
        console.error('[Service A] Error occurred when starting workers', {
            errorDetails: error.message,
        });
    }
})();
