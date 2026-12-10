---
title: Rate limiting, 429 and Retry-After
summary: Rate limiting caps how many requests a client can make in a period; going over it gets a 429 with Retry-After.
concepts:
  "429":
    name: 429 Too Many Requests
    aliases:
      - Too Many Requests
  token-bucket-concepto:
    name: token bucket
    aliases: []
  retry-after:
    name: Retry-After
    aliases: []
---

## definition

**Rate limiting** caps how many requests a client can make in a period: for example, five login attempts per minute. When a client goes over, the server responds **`429 Too Many Requests`** and can add the **`Retry-After`** header, which says how long to wait before trying again.

The store does not limit requests. This topic shows how it would look if it did, starting with its login.

## analogy

A token dispenser for a game machine: it holds five (the capacity) and a new one drops in every twelve seconds (the refill rate). If it is full, you can play five times in a row (a burst); when it is empty, you wait for the next token. This is how the **token bucket** algorithm works, a "bucket of tokens": each request spends a token and, with no tokens, it does not go through.

## problem

Without a limit, nothing stops someone from trying thousands of passwords on the login until one works, or a client with a bug from making requests in a loop and leaving everyone else without service. The OWASP API security risk list includes both: a login that allows trying passwords without restraint and unrestricted resource consumption.

## code:wire

### Moment 1. Today, in the store: a failed login

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=ana%40example.com&password=otra-clave

HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json
WWW-Authenticate: Bearer

{"type":"about:blank","title":"Unauthorized","status":401,
 "detail":"Incorrect email or password","instance":"/v1/login"}
```

This is the store's real response, in Problem Details ([[errores-problem-details]]). It can be repeated as many times as you like: the store does not count attempts, so someone could try passwords nonstop.

### Moment 2. If the store limited the login: 429 with `Retry-After` {fuera}

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=ana%40example.com&password=otra-clave

HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
Retry-After: 60

{"type":"about:blank","title":"Too Many Requests","status":429,
 "detail":"Too many attempts. Wait 60 seconds.","instance":"/v1/login"}
```

This is what it would look like, not the store: with an example limit of five attempts per minute, the sixth gets a 429. `Retry-After: 60` says to wait 60 seconds; it can also carry a date. In FastAPI it would be enough to raise `HTTPException(status_code=429, …, headers={"Retry-After": "60"})`: the store's Problem Details handler converts it and keeps the header. RFC 6585, which defines the 429, does not say who is counted or how: by credentials, by cookie, by resource or across the whole server.

### Moment 3. In another API: the headers that warn about the quota {fuera}

```http
HTTP/1.1 200 OK
Content-Type: application/json
RateLimit: "fixedwindow";a=99;w=50
RateLimit-Policy: "fixedwindow";q=100;w=60
```

This is not the store: it is the example from an IETF draft (`draft-ietf-httpapi-ratelimit-headers-12`, from November 2026) so that the server warns about the quota before reaching the 429. `RateLimit-Policy` describes the policy, which the server gives a name (here, `"fixedwindow"`): 100 requests (`q`) every 60 seconds (`w`). `RateLimit` says how the client is doing: it has 99 left (`a`) for the next 50 seconds (`w`). It is a draft, not yet a standard; the draft itself mentions that other headers are already used on the web for this, such as `X-RateLimit-Remaining`.

## code:server

This is how a bucket of tokens works inside. It is not the store's code: it is the algorithm in plain Python, with time as an input (the second at which each request arrives) so the result is always the same.

```python
CAPACIDAD, POR_SEGUNDO = 5, 5 / 60          # 5 tokens, and a new one every 12 seconds
cubo = {"fichas": 5.0, "ultimo": 0.0}       # starts full: it allows a burst of 5

def permitir(cubo: dict, ahora: float) -> bool:   # ahora: the second at which the request arrives
    recarga = (ahora - cubo["ultimo"]) * POR_SEGUNDO
    cubo["fichas"] = min(CAPACIDAD, cubo["fichas"] + recarga)   # 1. refill, without going over the maximum
    cubo["ultimo"] = ahora
    if cubo["fichas"] < 1:
        return False                        # 2. no tokens: the API would respond 429
    cubo["fichas"] -= 1                     # 3. with a token: it spends it and goes through
    return True

print([permitir(cubo, s) for s in [0, 1, 2, 3, 4, 5, 24]])
# [True, True, True, True, True, False, True]
```

The first five requests, one per second, go through: that is the burst. The one at second 5 does not, because in those five seconds less than half a token was refilled. At second 24 two tokens have already built up, and it goes through. Each client would have its own bucket; in a login, for example, one per email. If the API runs in several processes, the bucket cannot live in the memory of each one, because each process would have its own quota: it has to be in a store that all of them share. There are other algorithms: the **fixed window** (like the name `"fixedwindow"` of the policy in moment 3) counts the requests of each stretch of time, for example each minute, and goes back to zero when the next one starts, so around the change of stretch a client can get to spend two quotas in a row; the **sliding window** counts at each moment the ones of the last 60 seconds, and does not make that jump.

## bad

```http
HTTP/1.1 503 Service Unavailable
```

The 503 says the server cannot handle requests because of overload or maintenance: the client thinks the API is down for everyone, and does not know the problem is its own pace.

## good

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 60
```

The 429 says this client made too many requests in a short time, and `Retry-After` says when it can come back.

## bridge:typescript

A search box with autocomplete that sends a request on every keystroke is the fastest way to get a 429: wait for the user to stop typing for a moment before sending. And your function that wraps `fetch` should read `Retry-After` on a 429 and wait that long before retrying, instead of retrying right away ([[idempotencia-en-la-practica]]).

## interview

Rate limiting limits how many requests each client can make in a period, to protect against whoever tries passwords on the login and against clients that abuse the API or have bugs. A common algorithm is token bucket: a bucket of tokens with a capacity, which refills at a fixed rate and allows short bursts; others are the fixed window, which resets the counter in each stretch of time, and the sliding one, which counts the last seconds. When the limit is exceeded I respond 429 Too Many Requests with Retry-After, which says how long to wait, and if there are several processes, the counter lives in a shared store. To warn about the quota earlier, there is an IETF draft with the RateLimit and RateLimit-Policy headers. On the client side, Retry-After is respected.

## myths

- **"Limiting by IP is enough."** Many users can reach the internet with the same public IP: those in an office, or the customers of a provider that shares one IP among several homes (RFC 6269). A limit per IP punishes everyone for one. On a login, counting by email protects the account even if the attacker changes IP.
- **"429 and 503 are the same thing."** The 429 says this client went over its quota, and the others are still fine. The 503 says the server cannot handle anyone, because of overload or maintenance. Both can carry `Retry-After`.
- **"On a 429, you retry right away."** Retrying too early only brings another 429 and uses up quota. With `Retry-After`, you wait what it says; without it, you wait longer each time between attempts.
