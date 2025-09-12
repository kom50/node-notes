### Node.js Worker Threads and Clusters

This document provides an overview of Worker Threads and Clusters in Node.js, two mechanisms for handling parallelism and improving performance in Node.js applications, particularly for HTTP servers.

#### Worker Threads

#### What are Worker Threads?

- Worker Threads allow Node.js to run JavaScript code in parallel threads within a single process.
- Introduced in Node.js v10.5.0 (stable in v12), they are part of the `worker_threads` module.
- Ideal for CPU-intensive tasks (e.g., complex computations, data processing) that would otherwise block the single-threaded Node.js event loop.

#### Key Features

- **Isolated Execution**: Each worker runs in its own V8 instance with a separate event loop and memory space.
- **Communication**: Workers communicate with the main thread or other workers via message passing (using `postMessage` and `on('message')`).
- **Use Case**: Offloading tasks like cryptographic operations, image processing, or heavy calculations.

**Example Usage**

```js
const { Worker, isMainThread, parentPort } = require("worker_threads");

if (isMainThread) {
  const worker = new Worker(__filename);
  worker.on("message", (msg) => console.log(`Result: ${msg}`));
  worker.postMessage("Start computation");
} else {
  parentPort.on("message", () => {
    const result = 500000500000; // Example computation
    parentPort.postMessage(result);
  });
}
```

- In the context of the tested HTTP server, a Worker Thread could handle the `/compute` endpoint's calculation (`Result: 500000500000`) to avoid blocking the main thread.

#### Pros and Cons

Pros:

- Efficient for CPU-bound tasks within a single process.
- No need for inter-process communication (IPC) overhead.

Cons:

- Limited by the number of CPU cores.
- Overhead of creating workers and passing messages.

#### Clusters

##### What is a Cluster?

- The `cluster` module in Node.js enables a single Node.js process (the primary) to fork multiple child processes (workers) that share the same server port.
- Each worker runs its own event loop, making it ideal for I/O-bound tasks like HTTP servers.
- Workers utilize multiple CPU cores, improving scalability for handling concurrent requests.

##### Key Features

- **Primary-Worker Model:** The primary process forks workers and can distribute incoming connections (e.g., HTTP requests) across them.
- **Load Balancing**: Node.js automatically distributes incoming connections among workers (usually using round-robin scheduling on most platforms).
- **Use Case**: Scaling HTTP servers to handle high traffic, as seen in the concurrency tests for the `/` and `/compute` endpoints.

**Example Usage**

```js
const cluster = require("cluster");
const http = require("http");
const numCPUs = require("os").cpus().length;

if (cluster.isPrimary) {
  console.log(`Primary ${process.pid} is running`);
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork(); // Fork workers
  }
} else {
  http
    .createServer((req, res) => {
      if (req.url === "/") {
        res.writeHead(200);
        res.end("Hello, world!");
      } else if (req.url === "/compute") {
        res.writeHead(200);
        res.end("Result: 500000500000");
      }
    })
    .listen(8000);
  console.log(`Worker ${process.pid} started`);
}
```

- This example aligns with the tested HTTP server, handling requests to `/` and `/compute` across multiple workers, supporting the 50 concurrent requests in the tests.

#### Pros and Cons

##### Pros:

- Scales HTTP servers across CPU cores.
- Built-in load balancing for incoming connections.
- Workers share the same port, simplifying server setup.

##### Cons:

- Workers are separate processes, so sharing state requires IPC or external storage.
- Not ideal for CPU-intensive tasks unless combined with Worker Threads.

### Combining Clustering and Worker Threads

We can combine both clustering and worker threads. Clustering can distribute incoming requests across multiple cores, while each worker process can use worker threads for handling CPU-intensive tasks.

```js
import cluster from 'cluster';
import os from 'os';
import { Worker } from 'worker_threads';
import http from 'http';

if (cluster.isMaster) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  console.log(`Worker ${process.pid} started`);
  // HTTP server for handling requests
  http
    .createServer((req, res) => {
      console.log(`Request to ${req.url} handled by worker ${process.pid}`);
      if (req.url === '/compute') {
        try {
          const worker = new Worker('./workerTask.js');
          worker.on('message', (result) => {
            res.writeHead(200);
            res.end(`Result: ${result}`);
          });
          worker.on('error', (err) => {
            res.writeHead(500);
            res.end(`Worker error: ${err.message}`);
          });
        } catch (err) {
          res.writeHead(500);
          res.end(`Failed to create worker: ${err.message}`);
        }
      }
      else {
        res.writeHead(200);
        res.end('Hello, world!');
      }
    })
    .listen(8000);
}
```
**In this example:**

-  Cluster is used to create multiple processes.

- Each worker process handles HTTP requests and, when necessary, creates a Worker Thread for CPU-intensive tasks (e.g., /compute).

- **Use Case**: Use Clusters to handle concurrent HTTP requests and Worker Threads within each worker for CPU-intensive tasks (e.g., /compute endpoint).
- **Benefit**: Maximizes CPU utilization and maintains responsiveness for I/O-bound tasks.

#### Setup for Testing

To run the provided Vitest tests (`cluster.test.js`):

- Save the above server code as `server.js`.
- Install dependencies: `npm install --save-dev vitest supertest`.
- Configure Vitest in `vitest.config.js` (see test setup guide).
- Start the server: `node server.js`.
- Run tests: `npm test`.

#### Notes

- **Worker Threads**: Best for CPU-heavy tasks within a single process. Use when the `/compute` endpoint involves complex calculations.
- **Clusters**: Best for scaling I/O-bound tasks like HTTP servers. Essential for handling 50 concurrent requests as tested.
- **Performance**: Clusters leverage multiple cores for I/O, while Worker Threads offload CPU tasks within a process.
- **Testing**: The provided tests verify that the server handles both single and concurrent requests correctly, ensuring scalability.

For more details, see the Node.js Worker Threads documentation and Node.js Cluster documentation.

**Short Notes on `npx autocannon -c 100 -a 1000 http://localhost:8000/compute`**

- **Command Overview**: This command runs a performance benchmarking test using `autocannon`, a Node.js-based HTTP benchmarking tool, targeting the endpoint `http://localhost:8000/compute`.
- **`-c 100`**: Specifies **concurrency**, meaning 100 simultaneous connections (clients) will be used to send requests to the server.
- **`-a 1000`**: Indicates the total number of **requests** to be sent (1000 requests in this case).
- **Target URL**: `http://localhost:8000/compute` is the endpoint being tested, typically a local server running on port 8000, likely hosting a computational task.
- **Purpose**: The test evaluates the server's performance under load, measuring metrics like throughput, latency, and requests per second for the `/compute` endpoint.
- **Concurrency Test**: This is a **concurrency test** to simulate multiple users accessing the endpoint simultaneously, helping identify bottlenecks or performance issues in the server under high load.
- **Usage Context**: Commonly used in development or staging to assess how well a server handles concurrent requests before deployment to production.

**Example Output**: `autocannon` will provide metrics such as average latency, request rate, and errors, helping developers optimize the endpoint for scalability.

### Usefull links

- https://nodesource.com/blog/worker-threads-nodejs-multithreading-in-javascript
- https://piscinajs.dev/getting-started/Basic%20Usage
- https://www.npmjs.com/package/autocannon
- https://medium.com/@obada.almaleh/scaling-node-js-applications-with-clustering-and-worker-threads-2ae8695e663a
