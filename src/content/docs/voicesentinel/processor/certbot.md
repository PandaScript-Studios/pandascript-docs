---
title: "Certbot"
description: "Run the following command to create your SSL certificates."
sidebar:
  order: 6
---

Run the following command to create your SSL certificates

:::caution
First, stop the nginx service if it's running, or anything running on port 80.
:::

```bash
certbot certonly --standalone -d <yourdomain>
```

Now, test your nginx configuration

```bash
nginx -t
```

If all is good, restart nginx:

```bash
sudo systemctl restart nginx
```
