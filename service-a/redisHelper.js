/**
 * @file
 * File containing consumer and producer helper functions
 */

const { Queue, Worker } = require('bullmq');

const RedisClient = require('./redis');

const redisClient = RedisClient.getInstance();
const { redisConnection } = redisClient;

const producerQueueName = `queue-a-to-b`;
const consumerQueueName = `queue-b-to-a`;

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
            `[Producer A] Message added to queue ${producerQueueName} with job ID: ${job.id}`
        );
    } catch (error) {
        console.error('[Producer A] Error producing message:', error);
        throw error;
    }
};

const consumerWorker = new Worker(
    consumerQueueName,
    async (job) => {
        console.log(
            `[Consumer A] Received msg from B with jobId ${job.id} from queue ${consumerQueueName}:`,
            job.data
        );
    },
    {
        connection: redisConnection,
        concurrency: 1,
    }
);

consumerWorker.on('connected', () => {
    console.log('[Consumer A] Worker connected');
});

consumerWorker.on('error', (err) => {
    console.error('[Consumer A] Worker error:', err);
});

module.exports = {
    producer,
    consumerWorker,
};
