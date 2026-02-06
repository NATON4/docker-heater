# Docker Heat Lab

This project spins up a small Docker stack that intentionally generates CPU/RAM/IO load to warm up your laptop. It is designed to start with a single command and keep running until you stop it.

## What It Runs

`docker compose up --build` starts three services:

- `heater` - a Node.js app that spawns CPU workers and keeps a chunk of RAM allocated.
- `stress` - a `stress-ng` container that loads CPU, memory, and IO in a loop.
- `db` - a Postgres 16 container to keep a real database running (extra IO and background work).

## Quick Start

```bash
docker compose up --build
```

Stop everything:

```bash
docker compose down
```

## Configuration

All settings are environment variables. You can change them in `docker-compose.yml` or pass them in the shell.

### heater (Node.js)

- `CPU_WORKERS` - number of worker threads. Default: `2 * CPU cores`.
- `INTENSITY` - how much work each worker does per loop. Default: `12000`.
- `MEM_MB` - how many MB to allocate and keep in memory. Default: `2048`.

Example:

```bash
CPU_WORKERS=8 INTENSITY=20000 MEM_MB=4096 docker compose up --build
```

### stress (stress-ng)

- `STRESS_CPU` - number of CPU workers. `0` means "use all".
- `STRESS_VM` - number of VM stressors.
- `STRESS_VM_BYTES` - RAM per VM stressor (e.g. `1G`, `2G`).
- `STRESS_IO` - number of IO stressors.
- `STRESS_TIMEOUT` - how long a stress run lasts before restarting.

Example (hotter):

```bash
STRESS_CPU=0 STRESS_VM=4 STRESS_VM_BYTES=2G STRESS_IO=8 docker compose up --build
```

## Notes

- This stack is intentionally heavy. Watch your temps if you increase settings.
- If the fan noise or heat is too much, lower the values or stop the stack.

