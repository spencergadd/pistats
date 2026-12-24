# pistats

A small web page that shows how my Raspberry Pi is doing. I can open it from any device on my home network instead of having to SSH in.

It shows:

- CPU temperature
- CPU usage for each core
- load average
- memory and disk usage
- uptime and some basic system info

The page updates every 5 seconds and tells you if it can't reach the Pi. It doesn't save any history, it's just what's happening right now.

## Running it

You'll need Node.js on the Pi. I'm using version 20 on a Pi 4.

```bash
git clone https://github.com/spencergadd/pistats.git
cd pistats
npm install
npm run build
npm start
```

Then go to `http://<your-pi's-ip>:3000/stats`.

I use [pm2](https://pm2.keymetrics.io/) to keep it running:

```bash
pm2 start npm --name pistats -- start
pm2 save
pm2 startup   # prints a command to run so it starts on boot
```

## Good to know

- It only works on a Raspberry Pi, because the temperature comes from the `vcgencmd` command.
- There's no login, so I wouldn't put it on the open internet.

## How it works

It's a Next.js app written in TypeScript, with Tailwind for the styling. Most of the numbers come from Node's built-in `os` module, and disk usage comes from `df`. The code that collects it all is in `lib/system.ts`.

I'm an amateur and this is a hobby project, so there are probably better ways to do some of this.
