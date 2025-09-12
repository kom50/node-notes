import { parentPort } from 'worker_threads';

// throw new Error("Computation failed"); // for error testing

// Simulate a CPU-intensive task
const compute = () => {
  let sum = 0;
  for (let i = 1; i <= 100000000; i++) {
    sum += i;
  }
  return sum;
};

parentPort.postMessage(compute());
