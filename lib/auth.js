const axios = require('axios')
const http = require('http')
const open = require('open')
const ora = require('ora')

const {getCredentials, saveCredentials, BASE_URL, clearCredentials} = require("./api")
const { resolve } = require('path')

async function login(){
        const spinner = ora("Opening github login...").start()
    
        await new Promise((resolve, reject) => {
            const server = http.createServer(async (req, res) => {
                try {
                    const url = new URL(req.url, "http://localhost:9876")
                    
                    if(url.pathname === "/callback"){
                        const access_token = url.searchParams.get('access_token')
                        const refresh_token = url.searchParams.get('refresh_token')
                        const username = url.searchParams.get('username')
                        
                        if(access_token && refresh_token){
                            try {
                                saveCredentials({access_token, refresh_token, username})
                                console.log('Credentials saved successfully')
                                res.writeHead(200, {'Content-Type': 'text/html'})
                                res.end('<h1>Login successful! You can close this tab.</h1>')
                                server.close()
                                resolve()
                            } catch(err) {
                                console.log('Save error:', err.message)
                                reject(err)
                            }
                        } else {
                            res.writeHead(400, {'Content-Type': 'text/html'})
                            res.end('<h1>Login failed. Please try again.</h1>')
                            server.close()
                            reject(new Error("Login failed"))
                        }
                    }
                } catch(err) {
                    console.log('Handler error:', err.message)
                    reject(err)
                }
            })
    
            server.listen(9876, () => {
                spinner.succeed("Browser opened: Please log in with GitHub")
                open(`${BASE_URL}/auth/github?cli=true`)
            })
    
            setTimeout(() => {
                server.close()
                reject(new Error('Login timed out'))
            }, 120000)
        })
}

async function logout() {
    const creds = getCredentials()
    
    if (!creds) {
        console.log('You are not logged in.')
        return
    }

    try {
        await axios.post(`${BASE_URL}/auth/logout`, {
            refresh_token: creds.refresh_token
        })
    } catch(err) {
        clearCredentials()
    }

    clearCredentials()
    console.log('Logged out successfully.')
}

function whoami() {
    const creds = getCredentials()
    
    if (!creds) {
        console.log('You are not logged in. Run: insighta login')
        return
    }

    console.log(`Logged in as @${creds.username}`)
}

module.exports = { login, logout, whoami }