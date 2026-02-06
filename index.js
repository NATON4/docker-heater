const os = require('os')
const { Worker, isMainThread, workerData } = require('worker_threads')

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

if (isMainThread) {
  const cpuWorkers = Math.max(1, toInt(process.env.CPU_WORKERS, os.cpus().length * 2))
  const intensity = Math.max(1, toInt(process.env.INTENSITY, 12000))
  const memMb = Math.max(0, toInt(process.env.MEM_MB, 256))

  const hold = memMb > 0 ? Buffer.alloc(memMb * 1024 * 1024, 0) : null

  console.log('[heater] starting')
  console.log(`[heater] cpuWorkers=${cpuWorkers} intensity=${intensity} memMb=${memMb}`)
  if (hold) {
    console.log(`[heater] allocated ${memMb}MB to keep RAM warm`)
  }

  for (let i = 0; i < cpuWorkers; i += 1) {
    new Worker(__filename, { workerData: { intensity } })
  }

  setInterval(() => {
    console.log('[heater] still running')
  }, 10000)

  process.on('SIGTERM', () => {
    console.log('[heater] shutting down')
    process.exit(0)
  })
} else {
  const intensity = workerData && workerData.intensity ? workerData.intensity : 1000

  // Hot loop: xorshift to keep CPU busy without huge memory use.
  const burn = () => {
    let x = 123456789
    const rounds = intensity * 100000

    for (let i = 0; i < rounds; i += 1) {
      x ^= x << 13
      x ^= x >>> 17
      x ^= x << 5
      x >>>= 0
    }

    setImmediate(burn)
  }

  burn()
}
