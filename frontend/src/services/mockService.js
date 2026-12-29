
import {
  initialApplications,
  initialTransactions,
} from '../data/mockData'

const APPLICATIONS_KEY = 'loanAnalyzerApplications'
const TRANSACTIONS_KEY = 'loanAnalyzerTransactions'

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export async function getApplications() {
  await delay()

  const applications = readStorage(
    APPLICATIONS_KEY,
    initialApplications
  )

  if (!localStorage.getItem(APPLICATIONS_KEY)) {
    writeStorage(APPLICATIONS_KEY, applications)
  }

  return applications
}

export async function getApplicationById(id) {
  const applications = await getApplications()
  return applications.find((application) => application.id === id) || null
}

export async function saveApplication(application) {
  await delay()

  const applications = await getApplications()
  const index = applications.findIndex(
    (item) => item.id === application.id
  )

  if (index >= 0) {
    applications[index] = {
      ...applications[index],
      ...application,
    }
  } else {
    applications.push(application)
  }

  writeStorage(APPLICATIONS_KEY, applications)

  return application
}

export async function updateApplication(id, updates) {
  const applications = await getApplications()

  const index = applications.findIndex(
    (application) => application.id === id
  )

  if (index === -1) {
    throw new Error('Application not found.')
  }

  applications[index] = {
    ...applications[index],
    ...updates,
  }

  writeStorage(APPLICATIONS_KEY, applications)

  return applications[index]
}

export async function getTransactions() {
  await delay()

  const transactions = readStorage(
    TRANSACTIONS_KEY,
    initialTransactions
  )

  if (!localStorage.getItem(TRANSACTIONS_KEY)) {
    writeStorage(TRANSACTIONS_KEY, transactions)
  }

  return transactions
}

export async function updateTransactionCategory(id, category) {
  const transactions = await getTransactions()

  const updated = transactions.map((transaction) =>
    transaction.id === id
      ? { ...transaction, category }
      : transaction
  )

  writeStorage(TRANSACTIONS_KEY, updated)

  return updated
}

export async function resetMockData() {
  writeStorage(APPLICATIONS_KEY, initialApplications)
  writeStorage(TRANSACTIONS_KEY, initialTransactions)

  return {
    applications: initialApplications,
    transactions: initialTransactions,
  }
}

// OCR, identity verification, risk prediction, and chatbot responses
// will be simulated in the relevant workflow screens. They are not
// connected to real AI models or external verification services.
