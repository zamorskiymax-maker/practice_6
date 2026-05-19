const http = require('http')
const fs = require('fs')

const port = process.argv[2]

const server = http.createServer((req, res) => {
  const match = req.url.match(/^\/data\/(\d+)$/)

  if (req.method === 'PUT' && match) {
    const id = Number(match[1])

    let body = ''

    req.on('data', chunk => {
      body += chunk
    })

    req.on('end', () => {
      let updateData

      try {
        updateData = JSON.parse(body)
      } catch (e) {
        res.writeHead(400, {
          'Content-Type': 'application/json'
        })

        return res.end(JSON.stringify({
          error: 'Invalid JSON'
        }))
      }

      fs.readFile('data.json', 'utf8', (err, data) => {
        if (err) {
          res.writeHead(500, {
            'Content-Type': 'application/json'
          })

          return res.end(JSON.stringify({
            error: 'Cannot read file'
          }))
        }

        let items

        try {
          items = JSON.parse(data)
        } catch (e) {
          res.writeHead(500, {
            'Content-Type': 'application/json'
          })

          return res.end(JSON.stringify({
            error: 'Invalid file JSON'
          }))
        }

        const index = items.findIndex(item => item.id === id)

        if (index === -1) {
          res.writeHead(404, {
            'Content-Type': 'application/json'
          })

          return res.end(JSON.stringify({
            error: 'Not found'
          }))
        }

        items[index] = {
          ...items[index],
          ...updateData
        }

        fs.writeFile(
          'data.json',
          JSON.stringify(items),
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

            res.end(JSON.stringify(items[index]))
          }
        )
      })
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