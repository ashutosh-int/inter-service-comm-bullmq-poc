/**
 * @file
 * File containing consumer and producer helper functions
 */

const { Queue, Worker } = require('bullmq');

const RedisClient = require('./redis');

const redisClient = RedisClient.getInstance();
const { redisConnection } = redisClient;

const producerQueueName = `queue-b-to-a`;
const consumerQueueName = `queue-a-to-b`;

const DefaultOptions = {
    removeOnComplete: true,
    removeOnFail: { age: 48 * 3600 },
    backoff: { type: 'exponential', delay: 3000 },
    attempts: 3,
};

const producerQueue = new Queue(producerQueueName, {
    connection: redisConnection,
    defaultJobOptions: { ...DefaultOptions },
});

const producer = async (payload) => {
    try {
        const job = await producerQueue.add('process-message', payload);
        console.log(
            `[Producer B] Message added to queue ${producerQueueName} with job ID: ${job.id}`
        );
    } catch (error) {
        console.error('[Producer B] Error producing message:', error);
        throw error;
    }
};

const consumerWorker = new Worker(
    consumerQueueName,
    async (job) => {
        console.log(
            `[Consumer B] Received msg from A with jobId ${job.id} from queue ${consumerQueueName}:`,
            job.data
        );

        // Do some processing here

        // Send a response back to A
        await producer({
            from: 'B',
            msg: 'Hello from B - sent via sendMessage!',
            timestamp: new Date().toISOString(),
        });
    },
    {
        connection: redisConnection,
        concurrency: 1,
    }
);

consumerWorker.on('connected', () => {
    console.log('[Consumer B] Worker connected');
});

consumerWorker.on('error', (err) => {
    console.error('[Consumer B] Worker error:', err);
});

module.exports = {
    producer,
    consumerWorker,
};
