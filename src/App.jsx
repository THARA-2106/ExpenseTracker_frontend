import { useState, useEffect } from 'react'
import './App.css'
import Login from './components/Login'
import Signup from './components/Signup'
import BudgetManager from './components/BudgetManager'
import ExpenseAnalytics from './components/ExpenseAnalytics'

function App() {
  const [user, setUser] = useState(null)
  const [showLogin, setShowLogin] = useState(true)
  const [expenses, setExpenses] = useState([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [editingExpense, setEditingExpense] = useState(null)
  
  // Helpers for localStorage keys per-user
  const getExpensesKey = (email) => `expenses_${email}`

  // Load current user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      const parsed = JSON.parse(storedUser)
      setUser(parsed)
      const savedExpenses = localStorage.getItem(getExpensesKey(parsed.email))
      setExpenses(savedExpenses ? JSON.parse(savedExpenses) : [])
    }
  }, [])

  // When user changes (login/logout), load their expenses
  useEffect(() => {
    if (user) {
      const savedExpenses = localStorage.getItem(getExpensesKey(user.email))
      setExpenses(savedExpenses ? JSON.parse(savedExpenses) : [])
    } else {
      setExpenses([])
    }
  }, [user])

  // Persist expenses when they change for the logged-in user
  useEffect(() => {
    if (user) {
      localStorage.setItem(getExpensesKey(user.email), JSON.stringify(expenses))
    }
  }, [expenses, user])

  const handleLogin = (userData) => {
    setUser(userData)
    setShowLogin(false)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleSignup = (userData) => {
    setUser(userData)
    setShowLogin(false)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    setExpenses([])
    localStorage.removeItem('user')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Simple validation
    if (!description || !amount || !category || !date) {
      console.error('Please fill in all fields'); // Or show a user-friendly message
      return;
    }

    const expenseData = {
      description,
      amount: Number(amount), // Ensure amount is a number
      category,
      date,
      id: editingExpense?.id || crypto.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2,8)}`
    };
    try {
      if (editingExpense) {
        // Update existing expense locally
        setExpenses(expenses.map(exp =>
          exp.id === editingExpense.id ? { ...expenseData } : exp
        ))
        setEditingExpense(null)
      } else {
        // Add new expense locally
        setExpenses([...expenses, expenseData])
      }

      // Clear form fields after successful submission
      setDescription('')
      setAmount('')
      setCategory('food')
      setDate(new Date().toISOString().split('T')[0])

    } catch (error) {
      console.error('Error submitting expense:', error)
    }
  }

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setDescription(expense.description);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
    // Support both ISO strings and yyyy-mm-dd stored values
    const d = typeof expense.date === 'string' && expense.date.includes('T') ? expense.date.split('T')[0] : expense.date
    setDate(d);
  }

  const handleCancelEdit = () => {
    setEditingExpense(null)
    setDescription('')
    setAmount('')
    setCategory('food')
    setDate(new Date().toISOString().split('T')[0])
  }

  const handleDelete = async (id) => {
    try {
      // Remove the deleted expense from state
      setExpenses(expenses.filter(exp => exp.id !== id))
    } catch (error) {
      console.error('Error deleting expense:', error)
    }
  }

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  const categories = {
    food: '🍔 Food',
    transport: '🚗 Transport',
    shopping: '🛍️ Shopping',
    bills: '📝 Bills',
    other: '📌 Other'
  }

  if (!user) {
    return (
      <div className="auth-container">
        {showLogin ? (
          <Login onLogin={handleLogin} onSwitch={() => setShowLogin(false)} />
        ) : (
          <Signup onSignup={handleSignup} onSwitch={() => setShowLogin(true)} />
        )}
      </div>
    )
  }

  return (
    <div className="app">
      <header>
        <div className="header-content">
          <h1>Expense Tracker</h1>
          <div className="user-info">
            <span>Welcome, {user.name}!</span>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
        <div className="total-balance">
          <span>Total Spent:</span>
          <span className="amount">Rs {total.toFixed(2)}</span>
        </div>
      </header>
      
      <main>
        <BudgetManager expenses={expenses} />
        
        <div className="expense-form">
          <h2>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="amount">Amount</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                step="0.01"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="shopping">Shopping</option>
                <option value="bills">Bills</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="button-group">
              <button type="submit" className="submit-button">
                {editingExpense ? 'Update Expense' : 'Add Expense'}
              </button>
              {editingExpense && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="cancel-button"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="expenses-list">
          <h2>Recent Expenses</h2>
          {expenses.length === 0 ? (
            <p>No expenses yet. Add your first expense above!</p>
          ) : (
            <ul>
              {expenses.map((expense) => (
                <li key={expense.id} className="expense-item">
                  <div className="expense-info">
                    <span className="expense-description">
                      {expense.description}
                    </span>
                    <span className="expense-category">
                      {categories[expense.category]}
                    </span>
                    <span className="expense-date">
                      {new Date(expense.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="expense-amount">
                    Rs {expense.amount.toFixed(2)}
                  </div>
                  <div className="expense-actions">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="edit-button"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="delete-button"
                    >
                      🗑️
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ExpenseAnalytics expenses={expenses} />
      </main>
    </div>
  )
}

export default App