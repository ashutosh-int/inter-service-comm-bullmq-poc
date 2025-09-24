/* eslint-disable class-methods-use-this */

/**
 * @file
 * File containing Redis client class implementation
 */

const Redis = require('ioredis');

/**
 * RedisClient - A singleton class for Redis operations
 * Handles both standalone and cluster Redis connections
 *
 * @class
 */
class RedisClient {
    static #instance = null;

    /**
     * Private constructor - do not use directly
     * @throws {Error} If attempting to create multiple instances
     */
    constructor() {
        if (RedisClient.#instance) {
            throw new Error(
                'Use RedisClient.getInstance() to get the singleton instance'
            );
        }

        this.redisConnection = this.#getConnection();
        RedisClient.#instance = this;
    }

    /**
     * Returns the singleton instance of the RedisClient
     * @returns {RedisClient} The singleton instance
     */
    static getInstance() {
        if (!RedisClient.#instance) {
            RedisClient.#instance = new RedisClient();
        }

        return RedisClient.#instance;
    }

    /**
     * Creates a Redis instance based on the environment
     * @private
     * @returns {Redis.Cluster|Redis} The Redis instance
     * @throws {Error} If connection cannot be established
     */
    #getConnection() {
        try {
            const redisOptions = {
                maxRetriesPerRequest: null,
                host: 'localhost',
                port: 6379,
            };

            const connection = new Redis(redisOptions);

            // Error listener
            connection.on('error', (err) => {
                console.error('Redis connection error', { errorDetails: err });
            });

            return connection;
        } catch (error) {
            console.error(
                'Failed to initialize Redis client! Unable to setup redis connection.',
                { errorDetails: error }
            );
            throw error;
        }
    }

    /**
     * Closes the Redis connection gracefully
     * @returns {Promise<void>} Promise that resolves when connection is closed
     */
    async disconnect() {
        try {
            if (this.redisConnection) {
                await this.redisConnection.quit();
                console.log('Redis connection closed successfully');
            }
        } catch (error) {
            console.error('Error closing Redis connection', {
                errorDetails: error,
            });
            throw error;
        } finally {
            this.redisConnection = null;
            RedisClient.#instance = null;
        }
    }
}

module.exports = RedisClient;
