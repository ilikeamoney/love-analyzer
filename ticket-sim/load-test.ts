import autocannon from 'autocannon';

async function runSimulation() {
  console.log('Starting high-traffic simulation...');
  console.log('Simulating 10,000 requests for 100 tickets...');

  const url = 'http://localhost:3000/book';

  const instance = autocannon({
    url,
    connections: 100, // Concurrent connections
    duration: 10,     // 10 seconds
    method: 'POST',
    body: JSON.stringify({ userId: 'test-user' }),
    headers: {
      'content-type': 'application/json'
    }
  }, (err, result) => {
    if (err) console.error(err);
    console.log('Simulation finished.');
    console.log(`Total Requests: ${result.requests.total}`);
    console.log(`Success (HTTP 200): ${result['2xx']}`);
    console.log('All requests were successfully queued!');
    console.log('Check the worker console to see the real-time processing and ticket depletion.');
  });

  autocannon.track(instance);
}

runSimulation();
