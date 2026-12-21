# WireGuard private mesh (Server 1 ⇄ Server 2)

A point-to-point encrypted link so **all** replication traffic (Postgres logical
replication, Redis replication + Sentinel, MinIO site replication) and
inter-node control traffic travels over a private network, never the public
internet.

| Node     | Role           | WG address  | Public endpoint (example) |
| -------- | -------------- | ----------- | ------------------------- |
| Server 1 | primary / srv1 | `192.0.2.1` | `example.com:51820`       |
| Server 2 | replica / srv2 | `192.0.2.2` | `node2.example.net:51820` |

- Interface: `wg0`, UDP `51820`.
- Subnet: `192.0.2.0/24` (reserve `.1`/`.2` for nodes; `.10` is the keepalived
  **private VIP** that always points at the live Postgres/Redis primary — see
  `../keepalived/`).
- Keys are generated **on each node** (`wg genkey`); the private key never
  leaves its node. The templates below use `__PLACEHOLDERS__` the provisioning
  script fills in.

## Install (both nodes) — done by `ha/scripts/provision-node.sh`

```bash
apt-get update && apt-get install -y wireguard wireguard-tools
```

## Generate keys (each node)

```bash
umask 077
wg genkey | tee /etc/wireguard/privatekey | wg pubkey > /etc/wireguard/publickey
```

Exchange the two **public** keys between nodes (the provisioning script does
this over the existing SSH channel), then render `wg0.conf` from the matching
template and:

```bash
systemctl enable --now wg-quick@wg0
wg show            # verify handshake + transfer counters
ping -c3 192.0.2.2 # from srv1 (and 192.0.2.1 from srv2)
```

## Firewall

Open **only** UDP 51820 to the peer's public IP. Everything else
(5432/6379/9000/26379) binds to `192.0.2.0/24` and is never exposed publicly.

On the live boxes this is done by `../scripts/ha-host-fw.sh` (systemd unit
`ha-host-fw.service`), which also closes the other non-22/80/443 public ports.

Transport is **plain WireGuard over UDP, direct between the public IPs**. Never
wrap it in a TCP/WebSocket tunnel (wstunnel, chisel, frp, udp2raw, ...):
Hostinger's in-VM scanner treats those processes as malware and hard-stops the
VPS (S1, 2026-11-12, "Process: wstunnel"). The initial direct UDP test reached
about 520 Mbit/s with no loss. Subsequent high-volume transfers coincided with
inter-node UDP loss. On 2026-12-21, paired captures showed primary-to-replica
UDP loss. The reported 278 MB was WireGuard UDP payload received at 12:08:45
to 12:08:49 UTC during a later recovery attempt. At the original onset, the
primary's checkpoint redo positions advanced by 20.1 MiB from 11:13:24 to
11:18:23 UTC and by 279.7 MiB through 11:58:23 UTC. The 12:08 receiver resumed
at segment `2C/48000000`. Even the primary's 12:13 checkpoint was only about
76 MiB past that segment start. The UDP capture includes other traffic and
potential retransmits. The original trigger remains unverified. Keepalives
were configured and the watchdog switched both address families during
repeated outages.
The cap did not recover the dead link immediately. Once it recovered, the
40 Mbit/s queue transmitted about 425 MiB in 90 seconds. S1's reported replay
lag fell from about 38 MiB to zero and the standby passed every readiness sample. Retain
pacing while investigating the link loss. The primary template installs the
cap with `PostUp` so reprovisioning or recreating the interface preserves it. See
[`ha/README.md`](../README.md) for bulk transfer guidance.

After the link recovered, one capture contained about 635 MB of TCP payload
to the storage port and 76 MB from PostgreSQL. The primary's cap now gives
database, heartbeat and other traffic first service when they share the
queue with outbound TCP to port 9000. The storage band can use the full
shaped link when the other band is empty. Install the matching `PostUp` lines
in the existing S1 config and apply the child queue and filter to live `wg0`
without cycling the interface. The live update replaces the old `10:` queue
with `20:` to give the new queue type its own handle. Check
`tc -s qdisc show dev wg0` and `tc -s filter show dev wg0 parent 20:` for both
bands and the selected port.
To roll back the child queue, restore the previous `PostUp` lines and apply
`tc qdisc replace dev wg0 parent 1:1 handle 10: fq_codel limit 256`.

> Both boxes verified `modprobe wireguard` succeeds, so the kernel module is
> present; only `wireguard-tools` (the `wg`/`wg-quick` userspace) needs
> installing.
