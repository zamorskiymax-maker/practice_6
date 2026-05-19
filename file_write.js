const http = require('http')
const fs = require('fs')

const port = process.argv[2]

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/data') {
    let body = ''

    req.on('data', chunk => {
      body += chunk
    })

    req.on('end', () => {
      try {
        const json = JSON.parse(body)

        fs.writeFile(
          'data.json',
          JSON.stringify(json),
          err => {
            if (err) {
              res.writeHead(500, {
                'Content-Type': 'application/json'
              })

              return res.end(JSON.stringify({
                error: 'Cannot write file'
              }))
            }

            res.writeHead(200, {
              'Content-Type': 'application/json'
            })

            res.end(JSON.stringify({
              success: true
            }))
          }
        )
      } catch (e) {
        res.writeHead(400, {
          'Content-Type': 'application/json'
        })

        res.end(JSON.stringify({
          error: 'Invalid JSON'
        }))
      }
    })
  } else {
    res.writeHead(404, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify({
      error: 'Not found'
    }))
  }
})

server.listen(port)