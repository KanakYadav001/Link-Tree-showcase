import { config } from 'dotenv'
config()
import { Redis } from '@upstash/redis'


const Writer = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const Reader = new Redis({

    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
})


async function ConnectRedis() {
    try {
        await Writer.ping();
        await Reader.ping();
        console.log('Connected to Redis');

    }catch (error) {
        console.error('Error connecting to Redis:', error);
    }
}


export { ConnectRedis, Writer, Reader };


