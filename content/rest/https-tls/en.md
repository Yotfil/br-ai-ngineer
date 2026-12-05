---
title: HTTPS and TLS
summary: HTTPS is HTTP inside a TLS connection, which encrypts what travels and proves you are talking to the real server.
concepts:
  tls:
    name: TLS
    aliases:
      - HTTPS
      - SSL
  certificado:
    name: certificate
    aliases:
      - certificado
---

## definition

**HTTPS** is HTTP inside a **TLS** connection. TLS gives three things: nobody on the way can read what travels (confidentiality), nobody can change it without it being noticed (integrity), and the client knows it is talking to the real server (server authentication).

That last one is provided by the **certificate**: a document that says "this key belongs to `api.tienda.co`", signed by a certificate authority, an entity that the browser or the system trusts.

## analogy

A letter in a closed envelope with a wax seal. The envelope keeps it from being read (confidentiality), and a broken seal would reveal that someone opened it (integrity). Before handing it over, the mail carrier shows you an ID card signed by an office you trust (the certificate, signed by a certificate authority). What you can see is the address written on the envelope (the domain and the IP).

## problem

Without TLS, anyone on the same network, for example a café's wifi, reads what you send: the email and password of the login, or the token of every request. With a Bearer token, that is enough to impersonate you, because whoever has it can use it. They could also change the response before it reaches you.

## code:wire

### Moment 1. Without TLS: the login as it travels

```http
POST /v1/login HTTP/1.1
Host: api.tienda.co
Content-Type: application/x-www-form-urlencoded
Content-Length: 52

username=ana%40example.com&password=clave-de-ejemplo
```

This is how it travels with `http://`: text, as is. Anyone on the same network reads Ana's password and, in the response, her token.

### Moment 2. The TLS 1.3 handshake: a single round trip

```http
Client → ClientHello: versions and ciphers, its part of the key, SNI = api.tienda.co
Server → ServerHello: the chosen cipher and its part of the key
         # from here on, everything is encrypted
Server → EncryptedExtensions
Server → Certificate: the certificate of api.tienda.co, signed by an authority
Server → CertificateVerify: a signature made with the private key of that certificate
Server → Finished
Client:  checks the certificate and the signature
Client → Finished
         # HTTP now travels, encrypted
```

This is a diagram from the TLS 1.3 standard (RFC 8446), not the output of a tool. Before sending the request, the client and the server agree on the keys: this is the *handshake*. With the two parts of the key from the `ClientHello` and the `ServerHello`, both calculate the same key without it traveling, using a method called Diffie-Hellman, and everything that follows is encrypted. `CertificateVerify` proves that the server has the private key of the certificate. The client checks that the certificate is for `api.tienda.co` and that it was signed by an authority it trusts; if not, it cuts the connection. After a single round trip, it sends the request.

### Moment 3. With TLS: what is still in view

```http
# in view of whoever watches the network
IP 203.0.113.10, port 443
SNI: api.tienda.co                       # it goes in the ClientHello, unencrypted

# encrypted
POST /v1/login HTTP/1.1                  # the method and the path
Content-Type: application/x-www-form-urlencoded   # the headers
username=ana%40example.com&password=clave-de-ejemplo   # and the body
```

The SNI (*Server Name Indication*) tells the server which domain the client wants to talk to, because a single server can have certificates for several domains. Whoever watches the network sees the IP ([[url-a-respuesta]]) and, in the SNI, the domain; they do not see the path, the query, the headers or the body. An extension published in 2026, ECH (*Encrypted Client Hello*, RFC 9849), also encrypts the `ClientHello`, SNI included, if the client and the server use it.

### Moment 4. On the server side: TLS is not in the store's code

This topic has no server block, because the store has no TLS code: FastAPI does not do it. It is usually done by a *TLS termination proxy*, a program in front of the application (the FastAPI documentation names Traefik, Caddy, Nginx and HAProxy) that receives HTTPS, decrypts it and passes unencrypted HTTP to the application. FastAPI also has `HTTPSRedirectMiddleware`: an application that adds it redirects to `https://` every request that reaches it over `http://`. And with the `Strict-Transport-Security` header (HSTS), a server tells the browser that, for `max-age` seconds, it must always use HTTPS with that domain, and with `includeSubDomains`, also with its subdomains; the browser ignores it if it arrives without HTTPS.

## bridge:typescript

`fetch` does the whole handshake for you: your code receives the response already decrypted and never sees TLS. The difference that confuses the most: the path and the query travel encrypted, but they still remain in the browser history and in the server logs ([[anatomia-url]]).

## interview

HTTPS is HTTP over TLS, which gives confidentiality, integrity and server authentication. In the TLS 1.3 handshake, the client and the server calculate a shared key with Diffie-Hellman and, from the `ServerHello` on, everything is encrypted; the server sends its certificate and proves with a signature that it has the private key, and the client checks that the certificate is for the domain and was signed by a trusted authority. All of that costs a single round trip. It protects the transport, not the application: the IP and the domain are still in view, and it does not validate inputs or permissions. In production, TLS is usually terminated by a proxy in front of the application, and it is completed with HSTS so that the browser does not use HTTP again.

## myths

- **"HTTPS hides which site you visit."** Whoever watches the network sees the IP and, in the SNI of the `ClientHello`, the domain. What it encrypts is what is inside: the path, the headers and the body. Only ECH also encrypts the SNI, and only if both sides use it.
- **"With HTTPS, my API is secure."** TLS protects the trip. A token stolen some other way is still valid, and an API that does not check permissions still lets Luis see Ana's data: that belongs to [[autenticacion-autorizacion]].
- **"TLS encrypts the data with the certificate's key."** The certificate's key only signs (`CertificateVerify`) to prove who the server is. The data is encrypted with keys that the client and the server calculate in the handshake, with Diffie-Hellman, and that are new on every connection.
