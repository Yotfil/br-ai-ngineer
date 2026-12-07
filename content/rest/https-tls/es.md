---
title: HTTPS y TLS
summary: HTTPS es HTTP dentro de una conexión TLS, que cifra lo que viaja y prueba que hablas con el servidor de verdad.
concepts:
  tls:
    name: TLS
    aliases:
      - HTTPS
      - SSL
  certificado:
    name: certificado
    aliases:
      - certificate
---

## definition

**HTTPS** es HTTP dentro de una conexión **TLS**. TLS da tres cosas: nadie en el camino puede leer lo que viaja (confidencialidad), nadie puede cambiarlo sin que se note (integridad), y el cliente sabe que habla con el servidor de verdad (autenticación del servidor).

Esa última la da el **certificado**: un documento que dice «esta clave es de `api.tienda.co`», firmado por una autoridad certificadora, una entidad en la que el navegador o el sistema confían.

## analogy

Una carta en un sobre cerrado con lacre. El sobre impide leerla (la confidencialidad), y el lacre roto delataría que alguien la abrió (la integridad). Antes de entregarla, el cartero te muestra un carné firmado por una oficina en la que confías (el certificado, firmado por una autoridad certificadora). Lo que sí se ve es la dirección escrita en el sobre (el dominio y la IP).

## problem

Sin TLS, cualquiera en la misma red, por ejemplo el wifi de un café, lee lo que envías: el email y la contraseña del login, o el token de cada petición. Con un token Bearer, eso basta para hacerse pasar por ti, porque quien lo tiene lo puede usar. También podría cambiar la respuesta antes de que te llegue.

## code:wire

### Momento 1. Sin TLS: el login tal como viaja

```http
POST /v1/login HTTP/1.1
Host: api.tienda.co
Content-Type: application/x-www-form-urlencoded
Content-Length: 52

username=ana%40example.com&password=clave-de-ejemplo
```

Así viaja con `http://`: texto, tal cual. Cualquiera que esté en la misma red lee la contraseña de Ana y, en la respuesta, su token.

### Momento 2. El handshake de TLS 1.3: un solo viaje de ida y vuelta

```http
Cliente  → ClientHello: versiones y cifrados, su parte de la clave, SNI = api.tienda.co
Servidor → ServerHello: el cifrado elegido y su parte de la clave
           # desde aquí, todo va cifrado
Servidor → EncryptedExtensions
Servidor → Certificate: el certificado de api.tienda.co, firmado por una autoridad
Servidor → CertificateVerify: una firma hecha con la clave privada de ese certificado
Servidor → Finished
Cliente:   comprueba el certificado y la firma
Cliente  → Finished
           # ya viaja HTTP, cifrado
```

Es un esquema del estándar de TLS 1.3 (RFC 8446), no la salida de una herramienta. Antes de enviar la petición, el cliente y el servidor se ponen de acuerdo en las claves: es el *handshake* (apretón de manos). Con las dos partes de la clave del `ClientHello` y del `ServerHello`, los dos calculan la misma clave sin que viaje, con un método llamado Diffie-Hellman, y todo lo que sigue va cifrado. `CertificateVerify` demuestra que el servidor tiene la clave privada del certificado. El cliente comprueba que el certificado es de `api.tienda.co` y que lo firmó una autoridad en la que confía; si no, corta la conexión. Tras un solo viaje de ida y vuelta, ya envía la petición.

### Momento 3. Con TLS: qué sigue a la vista

```http
# a la vista de quien mira la red
IP 203.0.113.10, puerto 443
SNI: api.tienda.co                       # va en el ClientHello, sin cifrar

# cifrado
POST /v1/login HTTP/1.1                  # el método y la ruta
Content-Type: application/x-www-form-urlencoded   # las cabeceras
username=ana%40example.com&password=clave-de-ejemplo   # y el cuerpo
```

El SNI (*Server Name Indication*) le dice al servidor con qué dominio quiere hablar el cliente, porque un mismo servidor puede tener certificados de varios dominios. Quien mira la red ve la IP ([[url-a-respuesta]]) y, en el SNI, el dominio; no ve la ruta, la query, las cabeceras ni el cuerpo. Una extensión publicada en 2026, ECH (*Encrypted Client Hello*, RFC 9849), cifra también el `ClientHello`, SNI incluido, si el cliente y el servidor la usan.

### Momento 4. Del lado del servidor: TLS no está en el código de la tienda

Este tema no tiene bloque de servidor, porque la tienda no tiene código de TLS: no lo hace FastAPI. Lo suele hacer un *proxy de terminación TLS*, un programa delante de la aplicación (la documentación de FastAPI nombra Traefik, Caddy, Nginx y HAProxy) que recibe HTTPS, lo descifra y le pasa a la aplicación HTTP sin cifrar. FastAPI tiene además `HTTPSRedirectMiddleware`: una aplicación que lo añade redirige a `https://` toda petición que le llegue por `http://`. Y con la cabecera `Strict-Transport-Security` (HSTS), un servidor le dice al navegador que, durante `max-age` segundos, use siempre HTTPS con ese dominio, y con `includeSubDomains`, también con sus subdominios; el navegador no la tiene en cuenta si le llega sin HTTPS.

## bridge:typescript

`fetch` hace todo el handshake por ti: tu código recibe la respuesta ya descifrada y nunca ve TLS. La diferencia que más confunde: la ruta y la query viajan cifradas, pero siguen quedando en el historial del navegador y en los registros del servidor ([[anatomia-url]]).

## interview

HTTPS es HTTP sobre TLS, que da confidencialidad, integridad y autenticación del servidor. En el handshake de TLS 1.3, el cliente y el servidor calculan una clave común con Diffie-Hellman y, desde el `ServerHello`, todo va cifrado; el servidor envía su certificado y demuestra con una firma que tiene la clave privada, y el cliente comprueba que el certificado es del dominio y lo firmó una autoridad de confianza. Todo eso cuesta un solo viaje de ida y vuelta. Protege el transporte, no la aplicación: la IP y el dominio siguen a la vista, y no valida entradas ni permisos. En producción, TLS suele terminarlo un proxy delante de la aplicación, y se completa con HSTS para que el navegador no vuelva a usar HTTP.

## myths

- **"HTTPS esconde qué sitio visitas."** Quien mira la red ve la IP y, en el SNI del `ClientHello`, el dominio. Lo que cifra es lo de dentro: la ruta, las cabeceras y el cuerpo. Solo ECH cifra también el SNI, y solo si los dos lados la usan.
- **"Con HTTPS, mi API es segura."** TLS protege el viaje. Un token robado de otra forma sigue valiendo, y una API que no comprueba permisos sigue dejando a Luis ver los datos de Ana: eso es de [[autenticacion-autorizacion]].
- **"TLS cifra los datos con la clave del certificado."** La clave del certificado solo firma (`CertificateVerify`) para demostrar quién es el servidor. Los datos se cifran con claves que el cliente y el servidor calculan en el handshake, con Diffie-Hellman, y que son nuevas en cada conexión.
