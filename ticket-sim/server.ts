import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import { EventEmitter } from 'events';

class MemoryQueue extends EventEmitter {
  private queue: any[] = [];
  private processing = false;
  public results = new Map<string, any>();
  public totalTickets = 100;
  public successfulBuyers: string[] = [];
  public totalProcessed = 0;
  public totalQueued = 0;

  async add(data: any) {
    const jobId = `user_${Math.floor(Math.random() * 1000000)}`;
    this.queue.push({ jobId, data });
    this.totalQueued++;
    const queueNumber = this.totalQueued;
    this.results.set(jobId, { status: 'queued', queueNumber });
    
    this.emit('queued', { totalQueued: this.totalQueued });

    if (!this.processing) {
      this.process();
    }
    return { jobId, queueNumber };
  }

  private async process() {
    this.processing = true;
    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (job) {
        // Fast processing to simulate high load
        await new Promise(resolve => setTimeout(resolve, 5));
        if (this.totalTickets > 0) {
          this.totalTickets--;
          this.successfulBuyers.push(job.jobId);
          this.totalProcessed++;
          const result = { success: true, remaining: this.totalTickets, totalProcessed: this.totalProcessed, jobId: job.jobId };
          this.results.set(job.jobId, { status: 'completed', result });
          this.emit('processed', result);
        } else {
          this.totalProcessed++;
          const result = { success: false, remaining: 0, totalProcessed: this.totalProcessed, jobId: job.jobId };
          this.results.set(job.jobId, { status: 'completed', result });
          this.emit('processed', result);
        }
      }
    }
    this.processing = false;
    this.emit('finished', { successfulBuyers: this.successfulBuyers });
  }

  public reset(count: number) {
    this.totalTickets = count;
    this.queue = [];
    this.results.clear();
    this.successfulBuyers = [];
    this.totalProcessed = 0;
    this.totalQueued = 0;
    this.emit('reset', { totalTickets: this.totalTickets });
  }
}

const bookingQueue = new MemoryQueue();
const fastify = Fastify({ logger: false });

// Register CORS globally
fastify.register(fastifyCors, { 
  origin: true, // Allow all origins during development
  methods: ["GET", "POST", "OPTIONS"]
});

// --- SSE Real-time Streaming ---
fastify.get('/events', (request, reply) => {
  // Manually set headers to bypass any potential CORS plugin issues with raw responses
  reply.raw.setHeader('Content-Type', 'text/event-stream');
  reply.raw.setHeader('Cache-Control', 'no-cache');
  reply.raw.setHeader('Connection', 'keep-alive');
  reply.raw.setHeader('Access-Control-Allow-Origin', '*'); // Explicitly allow
  reply.raw.flushHeaders();

  const sendEvent = (type: string, data: any) => {
    if (reply.raw.writableEnded) return;
    reply.raw.write(`data: ${JSON.stringify({ type, ...data })}\n\n`);
  };

  let batchQueueCount = 0;
  let batchProcessed: any[] = [];
  const interval = setInterval(() => {
    if (batchQueueCount > 0) {
      sendEvent('batch_queued', { count: batchQueueCount });
      batchQueueCount = 0;
    }
    if (batchProcessed.length > 0) {
      const last = batchProcessed[batchProcessed.length - 1];
      const successCount = batchProcessed.filter(p => p.success).length;
      sendEvent('batch_processed', {
        count: batchProcessed.length,
        successCount,
        remaining: last.remaining,
        totalProcessed: last.totalProcessed
      });
      batchProcessed = [];
    }
  }, 200);

  const onQueued = () => batchQueueCount++;
  const onProcessed = (data: any) => batchProcessed.push(data);
  const onFinished = (data: any) => sendEvent('finished', data);
  const onReset = (data: any) => sendEvent('reset', data);

  bookingQueue.on('queued', onQueued);
  bookingQueue.on('processed', onProcessed);
  bookingQueue.on('finished', onFinished);
  bookingQueue.on('reset', onReset);

  request.raw.on('close', () => {
    clearInterval(interval);
    bookingQueue.off('queued', onQueued);
    bookingQueue.off('processed', onProcessed);
    bookingQueue.off('finished', onFinished);
    bookingQueue.off('reset', onReset);
  });
});

fastify.post('/book', async (request) => {
  const { userId = 'real_user' } = request.body as any;
  return await bookingQueue.add({ userId });
});

fastify.get('/status/:jobId', async (request, reply) => {
  const { jobId } = request.params as any;
  const status = bookingQueue.results.get(jobId);
  if (!status) return reply.code(404).send({ error: 'Not found' });
  return status;
});

fastify.post('/simulate', async (request) => {
  const { count = 5000 } = request.body as any;
  (async () => {
    for (let i = 0; i < count; i++) {
      bookingQueue.add({ userId: `user_${i}` });
      if (i % 200 === 0) await new Promise(r => setTimeout(r, 1));
    }
  })();
  return { status: 'started' };
});

fastify.get('/init', async () => {
  bookingQueue.reset(100);
  return { status: 'ok' };
});

fastify.listen({ port: 3000, host: '0.0.0.0' }, (err) => {
  if (err) { console.error(err); process.exit(1); }
  console.log('SSE Backend Server with CORS fix at http://localhost:3000');
});
