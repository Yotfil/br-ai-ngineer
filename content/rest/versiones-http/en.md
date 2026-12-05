---
title: HTTP/1.1 vs. HTTP/2 vs. HTTP/3
summary: All three versions carry the same methods, codes and headers; what changes is how they travel over the network.
concepts:
  http2:
    name: HTTP/2
    aliases: []
  http3:
    name: HTTP/3
    aliases: []
  multiplexacion:
    name: multiplexing
    aliases:
      - multiplexación
---

## definition

**HTTP/1.1** sends messages as text, and on each connection the responses arrive one after another. **HTTP/2** sends the same messages in binary frames and carries many requests at once over a single connection, each in its own *stream*: that is **multiplexing**. **HTTP/3** does the same over QUIC, a protocol that runs on UDP, another transport protocol, instead of on TCP ([[url-a-respuesta]]).

The methods, the status codes and the headers are the same in all three: what changes is how they travel.

## analogy

A supermarket checkout. With HTTP/1.1, each checkout serves one customer after another, and the browser opens several checkouts at once so as not to wait so long (several connections). With HTTP/2, a single checkout interleaves everyone's products (the streams in one connection), but if the belt jams, everyone waits (one lost TCP packet). With HTTP/3, each customer has their own belt in the same checkout: if one jams, the others keep going (QUIC's streams).

## problem

A page that requests dozens of resources waits a long time with HTTP/1.1: each connection serves them one after another, and browsers open only a few per domain, today normally six. HTTP/2 carries all the requests over one connection, but over TCP a lost packet stops all the streams until it is recovered. HTTP/3 avoids this, because in QUIC each stream moves forward on its own.

## code:wire

### Moment 1. HTTP/1.1: text, one response after another

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 41

{"id":42,"nombre":"café","precio":38000}
```

It is text you can read: the start line, the headers, a blank line and the body ([[anatomia-peticion-respuesta]]). The connection stays open for the next request, which is the normal behavior in HTTP/1.1, but on it the responses come out in the same order as the requests: a slow one makes the ones behind it wait.

### Moment 2. HTTP/2: the same request, and another at the same time

```http
# stream 1
:method: GET
:scheme: https
:authority: api.tienda.co                # instead of Host
:path: /v1/productos/42
accept: application/json                 # names are always lowercase

# stream 3, on the same connection and at the same time
:method: GET
:scheme: https
:authority: api.tienda.co
:path: /v1/clientes/me
authorization: Bearer <Ana's token>
```

This is one way of writing it so you can read it: on the network, what travels are binary frames, and the headers are compressed with a format called HPACK. The four that start with a colon are *pseudo-headers*: they carry what in HTTP/1.1 went in the start line and in `Host`. Each request goes in its own stream; the ones the client opens have odd numbers, each greater than the previous one: here, 1 and 3. The two responses can arrive interleaved, without one waiting for the other.

### Moment 3. HTTP/3: the server announces it with `Alt-Svc`

```http
HTTP/1.1 200 OK
Alt-Svc: h3=":443"; ma=3600              # "on port 443 I also speak HTTP/3"
```

A server that speaks HTTP/3 announces it in a response over HTTP/1.1 or HTTP/2 with the `Alt-Svc` header (*alternative service*): `h3` is HTTP/3, `":443"`, the port, and `ma` (*max age*), how many seconds the announcement is valid; without `ma`, it is valid for 24 hours. From then on, the browser can connect over QUIC, on UDP, with TLS 1.3 inside QUIC itself. The responses of the store's application do not carry this header.

### Moment 4. On the server side: the store's code does not change

This topic has no server block, because no endpoint of the store knows which version the request arrived in: FastAPI receives the same method, the same route and the same headers. Uvicorn, the server that runs the store ([[despliegue-uvicorn-docker]]), speaks HTTP/1.1; its documentation says it also supports HTTP/2, as an experimental feature that has to be enabled (`--http zttp --http2`), and the store does not enable it. If there is a proxy in front of the application ([[https-tls]]), the browser talks to it, and it is the proxy that decides which version it uses with the browser.

## bridge:typescript

In the Network tab of DevTools you can show the **Protocol** column (right-click on the table header): it says `h2` for HTTP/2 and `h3` for HTTP/3. Your code with `fetch` does not change: the browser and the server agree on the version, and you receive the same `Response`.

## interview

HTTP/1.1 sends text and, although the connection is reused, the responses come out one after another, so browsers open several connections per domain. HTTP/2 keeps the same methods, codes and headers, but sends them in binary frames, with compressed headers, and multiplexes many requests in streams of a single TCP connection; its limit is that one lost TCP packet slows down all the streams. HTTP/3 carries the same over QUIC, which runs on UDP, with independent streams and built-in TLS 1.3, and a server announces it with `Alt-Svc`. Nothing changes for the API's code: the version is decided by whoever talks to the browser.

## myths

- **"HTTP/2 changes the API."** The methods, the codes and the headers are the same; what changes is how they travel. The store's endpoints do not know which version the request arrived in.
- **"HTTP/2 ended head-of-line blocking."** Head-of-line blocking is when something stuck at the front makes everything behind it wait. HTTP/2 removed it within HTTP: a slow response no longer holds up the others. But in TCP it remains: one lost packet slows down all the streams, and the HTTP/2 standard itself says so. HTTP/3 solves it, with independent streams.
- **"HTTP/3 replaces HTTP/2."** A server can offer both versions, and announce HTTP/3 with `Alt-Svc` in a response over HTTP/1.1 or HTTP/2, as in moment 3. A browser that does not yet know the server speaks HTTP/3 starts with one of the others.
