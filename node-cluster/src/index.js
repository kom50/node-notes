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
          const worker = new Worker(new URL('./workerTask.js', import.meta.url), {
            type: 'module',
          });
          worker.on('message', (result) => {
            res.writeHead(200);
            res.end(`Result: ${result}`);
          });
          worker.on('error', (err) => {
            console.log("D ", err);
            res.writeHead(500);
            res.end(`Worker error: ${err.message}`);
          });
        } catch (err) {
          console.log(err);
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

//  npx autocannon -c 100 -a 1000 http://localhost:8000/compute
