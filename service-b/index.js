const { consumerWorker } = require('./redisHelper');

console.log('[Service B] Starting...');

(async () => {
    try {
        await consumerWorker.run();
    } catch (error) {
        console.error('[Service B] Error occurred when starting workers', {
            errorDetails: error.message,
        });
    }
})();
