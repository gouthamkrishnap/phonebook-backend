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

app.get('/api/persons', (request, response, next) => {
  Person.find({})
    .then(persons => {
      response.json(persons)
    })
    .catch(error => next(error))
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

app.post('/api/persons', (request, response, next) => {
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
  
  const person = new Person({
    name: body.name,
    number: body.number,
  })

  person.save()
    .then(savedPerson => {
      response.json(savedPerson)
    })
    .catch(error => next(error))
})

app.put('/api/persons/:id', (request, response, next) => {
  const body = request.body
  Person.findById(request.params.id)
    .then(person => {
      if (!person) {
        response.status(404).end()
        return null
      }
      
      person.name = body.name
      person.number = body.number

      return person.save()
      })
    .then(updatedPerson => {
      if (updatedPerson) {
        response.json(updatedPerson)
      }
    })
    .catch(error => next(error))
})

app.delete('/api/persons/:id', (request, response, next) => {
  Person.findByIdAndDelete(request.params.id)
    .then(person => {
      if (person) {
        response.status(204).end()
      }
      else {
        response.status(404).end()
      }
    })
    .catch(error => next(error))
})

const errorHandler = (error, request, response, next) => {
  console.log(error.message)
  
  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' })
  }

  next(error)
}

app.use(errorHandler)

const PORT = process.env.PORT
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
})