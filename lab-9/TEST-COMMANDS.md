# Lab 08 test commands — PowerShell

Keep `npm run dev` running in one VS Code terminal. Run these in a second terminal.

## GET: default
```powershell
curl.exe -i "http://localhost:3000/api/feedback"
```

## GET: offset pagination
```powershell
curl.exe -i "http://localhost:3000/api/feedback?limit=1&offset=0"
```

## GET: invalid limit (expect 400)
```powershell
curl.exe -i "http://localhost:3000/api/feedback?limit=51"
```

## GET: cursor pagination
Use an existing ID as the cursor:
```powershell
curl.exe -i "http://localhost:3000/api/feedback?limit=2&after=1"
```

## POST: create (expect 201)
```powershell
$body = '{"name":"Ava","message":"Helpful session"}'
curl.exe -i -X POST "http://localhost:3000/api/feedback" `
  -H "Content-Type: application/json" `
  -H "Idempotency-Key: lab08-demo-001" `
  -d $body
```

## POST: replay exact request (expect same ID and Idempotency-Replayed: true)
Run the exact same POST command again without restarting the server.

## POST: same key, different request (expect 409)
```powershell
$body2 = '{"name":"Ava","message":"A different message"}'
curl.exe -i -X POST "http://localhost:3000/api/feedback" `
  -H "Content-Type: application/json" `
  -H "Idempotency-Key: lab08-demo-001" `
  -d $body2
```

## POST: malformed JSON (expect 400)
```powershell
curl.exe -i -X POST "http://localhost:3000/api/feedback" `
  -H "Content-Type: application/json" `
  -H "Idempotency-Key: lab08-bad-json" `
  -d '{"name":'
```

## POST: empty name (expect 422)
```powershell
$body3 = '{"name":" ","message":"Test message"}'
curl.exe -i -X POST "http://localhost:3000/api/feedback" `
  -H "Content-Type: application/json" `
  -H "Idempotency-Key: lab08-empty-name" `
  -d $body3
```

## POST: too-long message (expect 422)
```powershell
$longMessage = "x" * 1001
$body4 = @{ name = "Ava"; message = $longMessage } | ConvertTo-Json -Compress
curl.exe -i -X POST "http://localhost:3000/api/feedback" `
  -H "Content-Type: application/json" `
  -H "Idempotency-Key: lab08-long-message" `
  -d $body4
```

## POST: missing key (expect 400)
```powershell
curl.exe -i -X POST "http://localhost:3000/api/feedback" `
  -H "Content-Type: application/json" `
  -d '{"name":"Ava","message":"No key"}'
```

## Final checks
```powershell
npm run build
npm start
```

Repeat GET/POST checks against the production server. The in-memory idempotency Map resets when the server process restarts, so perform replay/conflict tests before restarting.
