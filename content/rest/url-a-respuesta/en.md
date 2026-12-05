---
title: What happens when you type a URL and press Enter
summary: The browser looks up the domain's IP (DNS), opens a connection (TCP), encrypts it (TLS), sends the request and gets the response.
concepts:
  dns:
    name: DNS
    aliases: []
  tcp:
    name: TCP
    aliases: []
  ttfb:
    name: TTFB
    aliases: []
---

## definition

When you type `https://api.tienda.co/v1/productos/42` and press Enter, four things happen before you see the café: the browser looks up the domain's IP address, opens a connection with that server, encrypts it and, over that connection, sends the HTTP request and receives the response.

Each step has its name. **DNS** is the system that converts a name like `api.tienda.co` into an IP address, the number a server is found by on the internet. **TCP** is the protocol that opens the connection and guarantees that the bytes arrive complete and in order. **TLS** is the encryption of that connection.

## analogy

Calling a store to ask for a price. You look up its number in the directory (DNS: the name becomes a number). You dial and wait for someone to answer (TCP: the line stays open). You agree to speak in code so nobody else understands (TLS). And then you ask your question and listen to the answer (the HTTP request and response).

## problem

If you do not know the journey, you do not know where to look when something fails. If the domain is not found, there is no HTTP response: your server does not even find out, and it is not a 500. An expired certificate cuts the connection before the request goes out, and a timeout can happen before your code gets to run.

## code:wire

### Moment 1. DNS: the name becomes an IP

```http
# What IP does api.tienda.co have?
api.tienda.co  →  203.0.113.10
```

The browser needs an IP to connect. If it looked it up recently, it has it stored in its cache; if not, it asks a DNS server. `203.0.113.10` is an address reserved for documentation examples (RFC 5737): no real server uses it.

### Moment 2. TCP and TLS: the connection is opened and encrypted

```http
# TCP, three messages with 203.0.113.10, port 443:
browser → server   SYN       "shall we open a connection?"
server → browser   SYN-ACK   "yes, let's open it"
browser → server   ACK       "ready"
# TLS: the server shows its certificate and they agree on the encryption keys
```

Those three messages are called the TCP *handshake*. The port is 443 because the URL starts with `https` and does not say another one: it is the default port of HTTPS. After that, TLS encrypts the connection; how it does it is covered in [[https-tls]].

### Moment 3. The request travels inside the encrypted connection

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co              # the domain: there can be more than one site on that IP
Accept: application/json         # the response it expects: JSON
```

The `Host` header repeats the domain, because the connection was opened with the IP and not with the name: that way the server knows which of its sites the request is for.

### Moment 4. The response: the first byte and the rest

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 41               # the body is 41 bytes: the é in café takes two

{"id":42,"nombre":"café","precio":38000}
```

The time that passes until the first byte of this response arrives is called **TTFB** (*time to first byte*). DevTools measures it from when the request goes out: it includes the round trip over the network and the time the server takes to prepare the response.

## code:server

In the store, the request of moment 3 is handled by this endpoint. `router` is the `APIRouter` of the file and `repository` is the module with the product queries.

```python
# app/productos/router.py
from typing import Annotated
from fastapi import APIRouter, Path

from app.productos import repository     # taken for granted: the product queries

router = APIRouter()

@router.get("/v1/productos/{id}")
def obtener_producto(id: Annotated[int, Path(gt=0)]):
    # 1. When this line runs, DNS, TCP and TLS have already happened.
    # 2. FastAPI has already read the request: it took id=42 from the path /v1/productos/42.
    return repository.buscar(id)         # 3. the café: the JSON of moment 4 (without the 404 case)
```

When FastAPI calls this function, the whole previous journey has already finished: the function only sees an HTTP request that has already been read. It is common for another program to sit in front of the application, a proxy that terminates TLS: it receives the encrypted connection, decrypts it and passes the request to the application as plain HTTP.

## bridge:typescript

In DevTools, in the **Network** tab, the **Timing** view of each request shows these phases: `DNS Lookup` (moment 1), `Initial connection` (moment 2, TCP and TLS together), `Request sent` (moment 3), `Waiting (TTFB)` and `Content Download` (moment 4). If a request is slow, that breakdown tells you whether the network or the server is to blame. The difference that confuses people most: `await fetch(url)` finishes when the response headers arrive, not the body; you wait for the body separately, with `await respuesta.json()`.

## interview

First the browser looks up the domain's IP: if it does not have it in its cache, it makes a DNS query. With the IP it opens a TCP connection with the three-message handshake, SYN, SYN-ACK and ACK, to port 443, the default one for HTTPS; and over it it negotiates TLS: the server presents its certificate and they agree on the encryption keys. Over that encrypted connection it sends the HTTP request, with the `Host` header to say which domain it is for. In front of the application there is usually a proxy that terminates TLS and passes the request on; the application responds and the browser receives the response. The TTFB measures how long its first byte takes to arrive.

## myths

- **"The backend receives the request exactly as it left the browser."** Between the two there are usually other programs: a CDN, a load balancer or a proxy, which can remove or add headers. For example, `X-Forwarded-For` carries the IP of the original client, because the one your application sees is the proxy's.
- **"Every request repeats DNS, TCP and TLS."** The IP is stored in cache for a while, and in HTTP/1.1 the connection is reused by default for the following requests (persistent connection). That is why the first request to a domain usually takes longer: it is the one that does the three steps.
- **"TTFB is how long my backend takes."** It is more: DevTools counts in `Waiting (TTFB)` the round trip over the network too, and MDN defines it from the start, with DNS, TCP and TLS included. A high TTFB points to the server, but it is not always just your code.
- **"If the URL does not say a port, there is no port."** There is always one: if the URL does not write it, it is 80 for `http` and 443 for `https`.
