import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from "axios";
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const SignUp = () => {

  const [showPassword, setShowPassword] = useState(false);

  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [agreed, setAgreed] = useState(false) 

  const [loading, setLoading] = useState("")
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")

  const submit = async (e) => {
    e.preventDefault()

    setLoading("Please wait as we upload your data")
    setError("") 

    try {
      const data = new FormData()
      data.append("username", username)
      data.append("email", email)
      data.append("phone", phone)
      data.append("password", password)

      const response = await axios.post("https://agnes.alwaysdata.net/api/signup", data)

      setLoading("")
      setSuccess(response.data.message)

      // Reset the form
      setUsername("")
      setEmail("")
      setPhone("")
      setPassword("")
      setAgreed(false)

    } catch (error) {
      setLoading("")
      setError(error.message)
    }
  }

  return (
    <div className='row justify-content-center p-5' style={{ backgroundColor: 'rgb(248, 250, 250)' }}>
      <div className='col-md-6 card shadow'>

        <h1 className='text-primary text-center p-2 m-2'>Sign up</h1>

        <form action="" onSubmit={submit}>

          <p className='text-warning'>{loading}</p>
          <p className='text-success'>{success}</p>
          <p className='text-danger'>{error}</p>

          <input type="text" placeholder='Enter your name' className='form-control' value={username} onChange={(e) => setUsername(e.target.value)} required />
          <br />
          <input type="email" placeholder='Enter email' className='form-control' value={email} onChange={(e) => setEmail(e.target.value)} required />
          <br />
          <input type="tel" placeholder='Enter phone number' className='form-control' value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <br />

          {/* Password with Eye Toggle */}
          <div className="input-group">
            <input
              type={showPassword ? "text" : "password"}
              placeholder='Enter password'
              className='form-control'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <br />

          {/* Terms and Conditions Checkbox */}
          <div className="form-check mb-3">
            <input
              type="checkbox"
              className="form-check-input btn btn-outline-primary p-2"
              id="terms"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              required
            />
            <label className="form-check-label" htmlFor="terms">
              I agree with the <Link to="/terms">Terms and Conditions</Link>
            </label>
          </div>

          <input
            type="submit"
            value='signup'
            className='btn btn-primary text-white w-100'
            disabled={!agreed} 
          />

          <p className='mt-3'>Already have an account? <Link to='/signin'>Sign in</Link></p>

        </form>
      </div>
    </div>
  )
}

export default SignUp