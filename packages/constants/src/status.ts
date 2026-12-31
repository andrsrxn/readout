export type StatusCodeInfo = 100 | 101 | 102 | 103
export type StatusCodeSuccess = 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 226
export type StatusCodeDeprecated = 305 | 306
export type StatusCodeRedirect = 300 | 301 | 302 | 303 | 304 | StatusCodeDeprecated | 307 | 308
export type StatusCodeClientError =
  | 400
  | 401
  | 402
  | 403
  | 404
  | 405
  | 406
  | 407
  | 408
  | 409
  | 410
  | 411
  | 412
  | 413
  | 414
  | 415
  | 416
  | 417
  | 418
  | 421
  | 422
  | 423
  | 424
  | 425
  | 426
  | 428
  | 429
  | 431
  | 451
export type StatusCodeServerError = 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511
// biome-ignore lint/style/noMagicNumbers: -1 is used to indicate an unknown status code
export type UnofficialStatusCode = -1

export type StatusCode =
  | StatusCodeInfo
  | StatusCodeSuccess
  | StatusCodeRedirect
  | StatusCodeClientError
  | StatusCodeServerError
  | UnofficialStatusCode

export type StatusCodeContentless = 101 | 204 | 205 | 304
export type StatusCodeContentful = Exclude<StatusCode, StatusCodeContentless>
