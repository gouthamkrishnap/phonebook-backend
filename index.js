require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const Person = require('./models/person')

let persons = [
  { 
    "id": "1",
    "name": "Arto Hellas", 
    "number": "040-123456"
  },
  { 
    "id": "2",
    "name": "Ada Lovelace", 
    "number": "39-44-5323523"
  },
  { 
    "id": "3",
    "name": "Dan Abramov", 
    "number": "12-43-234345"
  },
  {
    "id": "4",
    "name": "Mary Poppendieck", 
    "number": "39-23-6423122"
  }
]

morgan.token('body', (request, response) => {
  const body = JSON.stringify(request.body)
  return body
})

const app = express()

app.use(express.json())
app.use(morgan(':method :url :status :res[content-length] :response-time ms :body'))
app.use(express.static('dist'))

app.get('/', (request, response) => {
  response.send('<h1>Phonebook</h1>')
})

app.get('/api/persons', (request, response) => {
  Person.find({}).then(persons => {
    response.json(persons)
  })
})

app.get('/api/persons/:id', (request, response) => {
  Person.findById(request.params.id)
    .then(person => {
      response.json(person)
    })
    .catch(error => {
      response.status(404).end()
    })
})

app.get('/info', (request, response) => {
  const countOfPeople = Person.length
  const date = new Date()

  response.send(`
    <p>Phonebook has info for ${countOfPeople} people</p>
    <p>${date.toString()}</p>
  `)
})

app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id
  persons = persons.filter(person => person.id !== id)

  response.status(204).end()
})

const generateId = () => {
  const maxId = Math.floor(Math.random() * 100000) + 1
  
  return String(maxId)
}

app.post('/api/persons', (request, response) => {
  const body = request.body

  if (!body.number){
    return response.status(400).json({
      error: 'number missing'
    })
  }
  else if (!body.name) {
    return response.status(400).json({
      error: 'name missing'
    })
  }
  else if (persons.some(person => person.name === body.name)) {
    return response.status(400).json({
     error: 'name must be unique'
    })
  }
  
  const person = {
    id: generateId(),
    name: body.name,
    number: body.number
  }

  persons = persons.concat(person)

  response.json(person)
})

const PORT = process.env.PORT
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
})