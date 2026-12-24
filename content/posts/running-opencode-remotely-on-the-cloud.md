---
title: Running OpenCode remotely on the cloud
date: 2026-12-24T13:30:20.000Z
tags:
  - aws
  - devops
  - ai
cover: covers/running-opencode-remotely-on-the-cloud.webp
---

For the past year, OpenCode has been my coding harness of choice. I find it the most intuitive, it's open source, and I love the team behind it.

It's one of the few harnesses that lets you connect multiple subscription providers without lock-in, unlike Claude Code. I find that a godsend.

But lately, it's been slowing down my PC as my usage has increased. When you have 10+ agent sessions running CI and verification checks concurrently, it starts to add up and hog system resources.

My PC becomes unresponsive when I try to do other tasks, and I can't put it to sleep without disrupting agent sessions.

So I bit the bullet, bought a VPS, and set it up to run on the cloud.

OpenCode follows a [client/server architecture](https://anoma.ly/notes/opencode-2-0), so I can host the server as a single background process and connect from my local machine through the TUI, Desktop, or web interface while keeping my PC free.

In this post, I'll walk through my setup, what it costs, and how you can replicate it for yourself.

> If you haven't already, I recommend checking out this [blog post](https://awsfundamentals.com/blog/excalidash-lightsail#why-lightsail-and-not-ec2-or-ecs) from AWS Fundamentals. It's a great write-up and heavily inspired this article.

## The architecture

![Architecture diagram: TUI and web clients connect over HTTPS through Route 53 and a static IP to Caddy, OpenCode, and SQLite on a Lightsail instance, with daily snapshots and backups saved to Lightsail.](architecture.png)

The setup is simple. I run OpenCode as a daemon service on a single Lightsail instance, with Caddy as my ingress. Caddy terminates TLS and proxies WebSocket and SSE traffic to the port OpenCode runs on. As a bonus, Caddy automatically gets a free TLS certificate, so I can attach a custom domain.

The OpenCode server itself binds to all network interfaces (`0.0.0.0`) on port `49374`.

```ini
[Unit]
Description=OpenCode managed server
Requires=opencode-secrets.service
Wants=network-online.target
After=network-online.target opencode-secrets.service

[Service]
Type=simple
WorkingDirectory=__OPENCODE_WORKSPACE__
EnvironmentFile=__OPENCODE_SECRETS_PATH__
ExecStart=__OPENCODE_BIN__ serve --service --hostname 0.0.0.0 --port 49374
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

I also have a Lightsail bucket that holds nightly database backups and generated secrets such as `OPENCODE_PASSWORD`, which is used for pairing. The backup setup has two layers. The first is a daily Lightsail snapshot of the whole disk at 03:00 UTC. The second is a nightly cron job that copies the OpenCode SQLite database and syncs it to the bucket.

## Deploying it

I have the whole setup open sourced in my [repo](https://github.com/Armadillidiid/opencode-lightsail). It's a single CDK stack you can get up and running with one deploy command, as long as you have the following prerequisites:

1. An AWS account with credentials set up
2. AWS CLI v2
3. Node.js 24 or newer
4. `pnpm@11` or Corepack enabled

The CDK stack deploys a Lightsail instance, a static IP, an optional Route 53 record, and a Lightsail bucket to your configured default region.

### 1. Clone and install

```bash
git clone https://github.com/Armadillidiid/opencode-lightsail.git
cd opencode-lightsail
pnpm install
```

### 2. Bootstrap CDK if you haven't already

CDK needs a small bootstrap stack in your target region before the first deploy. You only do this once.

```bash
pnpm cdk bootstrap aws://<account-id>/eu-west-2 --profile <your-profile>
```

### 3. Deploy

Pass your own hostname as context:

```bash
pnpm deploy --profile <profile> -c hostname=<your-domain>
```

If you don't have a domain and prefer to use the static IPv4 address, set `tlsMode` to `http`. This makes Caddy serve plain HTTP on port 80.

```bash
pnpm deploy --profile <profile> -c tlsMode=http
```

There's a lot more you can configure via context, such as the instance size, OpenCode version, and backup retention duration. Check out the [configuration reference](https://github.com/Armadillidiid/opencode-lightsail#configuration-reference) for the full list of overrides and their defaults.

After a few minutes, the stack should finish deploying and print output similar to this:

```text
Outputs:
OpenCodeLightsail.PublicIp = 203.0.xxx.xx
OpenCodeLightsail.BucketName = opencode-lightsail-xxxxxxxxxx
OpenCodeLightsail.Hostname = opencode.example.com
OpenCodeLightsail.InstanceName = opencode-lightsail
OpenCodeLightsail.OpenCodeUrl = https://opencode.example.com
```

### 4. Connect your domain to the instance (optional)

Your instance should be up by now, but visiting your hostname may or may not work depending on where your DNS is managed and which config you used.

If you didn't set `tlsMode` to `http`, you'll need to make sure your hostname resolves via DNS.

1. If your DNS is on Route 53, you don't have to do anything: with `dnsMode=route53`, CDK automatically creates the `A` record in your hosted zone.
2. If your DNS is outside AWS, you'll need to create it yourself. With `dnsMode=manual`, create an `A` record for your `Hostname` that points to the `PublicIp` of the Lightsail instance. For example, my domain `emmanuelisenah.com` is on Cloudflare, so I had to create the `A` record there shortly after deploying.

Caddy will keep retrying ACME validation with backoff (1m, 2m, 5m, 10m, 20m, 30m, 1h, 2h, 3h, 6h…) until your hostname is reachable and it can get a TLS certificate. You'll know it succeeded when your browser doesn't show an HTTPS warning.

![Firefox address bar showing a secure HTTPS connection to opencode.emmanuelisenah.com.](https-connection.png)

### 5. Pair your client with the server

Finally, you can connect your TUI, Desktop, or web client to the deployed instance. To do that, first log in to the AWS Console and connect to the instance via SSH. If you want to use your desktop terminal as well, you can download the `.pem` file.

Once in, you'll be greeted by a nice MOTD that prints your OpenCode password for pairing, along with other useful information.

![Terminal MOTD showing the OpenCode server URL, server password, service status, workspace path, and device pairing commands.](ssh-motd.png)

You can copy the server password and use it to connect to the TUI. Alternatively, if you prefer a passwordless option, you can initiate a one-time pairing for GUI clients.

![Terminal output from the opencode pair command showing a one-time pairing URL and QR code.](pair-command.png)

Open the URL or scan the QR code on your client, and you should be good to go.

![OpenCode "Connect to a server" screen.](connect-to-server.png)

## Why Lightsail as my VPS?

You might be wondering why I didn't reach for an EC2 instance. The reason is simple: **simplicity**.

With EC2, even though you can do it all via IaC, you'll be setting up a VPC, public subnets, an internet gateway, route tables, and a security group before you can run any workload.

Whereas with Lightsail, all of it runs on AWS infrastructure. It's the truly managed option for compute. You pick a plan, read the monthly price, and deploy. You get a compute instance, a static IP, and object storage without thinking about IAM policies or whipping out the AWS calculator to estimate your monthly spend.

If you've ever used Hetzner or DigitalOcean, this feels more like a traditional VPS.

## Cost breakdown

Your biggest cost driver comes down to the instance size you pick—or, in Lightsail speak, the bundle ID.

For the use case of developing software with coding agents, the bare minimum I'd recommend based on testing is the $24 plan. As of writing, it gives you **4 GB of memory**, **2 vCPUs**, **80 GB SSD** storage, and **4 TB** transfer.

Anything below that will likely struggle with memory pressure, resulting in a noticeably sluggish experience.

![Lightsail pricing grid from $5 to $384 per month, showing the $24 plan with 4 GB memory, 2 vCPUs, 80 GB SSD storage, and 4 TB transfer..](lightsail-pricing.png)

If you've ever tried to deploy the KiroCrew blueprint, you might have noticed that this is their required minimum too.

Here's the total breakdown:

| Resource                          | USD / month |
| --------------------------------- | ----------- |
| Lightsail instance (`medium_3_0`) | $24         |
| Lightsail bucket (`small_1_0`)    | $1          |
| Static IP while attached          | $0          |
| Automatic snapshots               | < $1        |
| **Total**                         | **$25+**    |

## Downsides compared to EC2

Lightsail instances have a limitation: you can't attach an IAM instance profile to them. This is simply because they don't run within your AWS account, and assuming an IAM role from another account requires cross-account assume permissions.

In simpler terms, you can create a role trust policy within your AWS account that allows your Lightsail instance's ARN to assume the role, but the source (which is an AWS-managed account) also needs to allow `sts:AssumeRole` on that role—and that's out of your control.

This is the main reason AWS's Lightsail blueprints (e.g., OpenClaw and KiroCrew) have access to services like Bedrock, while your customer-managed Lightsail instance doesn't. Those blueprints have been pre-allowed to let a Lightsail instance assume the IAM role in your account.

## Closing

You can deploy a remote OpenCode server in under 3 minutes with a single command.

While that's nice, it still requires some baseline knowledge of IaC. I'm looking to build an application that abstracts all of this behind a service.

In short, I want to make it so easy that deploying the stack in your AWS account is just a click of a button.

![Kiro Crew setup dialog showing three cloud crew sizes.](kiro-crew-setup.png)

Kinda like how you can deploy a remote KiroCrew from the Kiro desktop app.

While I'm at it, I also want to look into integrating Tailscale so you don't have to expose your server to the internet.

That's for the future anyway. Until then, I hope this helps you presently.
