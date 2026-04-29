const fs = require("fs")
const path = require("path")
const os = require("os")
const axios = require("axios")

const CREDENTIALS_PATH = path.join(os.homedir(), ".insighta", "credentials.json")
const BASE_URL = process.env.INSIGHTA_API_URL ||  'https://hng-stage1-backend-production-4bcf.up.railway.app'

function getCredentials(){
    try{
        if(fs.existsSync(CREDENTIALS_PATH)){
            return JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf-8"))
        }
    }catch(err){
        return null
    }

    return null
}

function saveCredentials(data){
    const dir = path.dirname(CREDENTIALS_PATH)
    if(!fs.existsSync(dir)){
        console.log('Creating dir...')
        fs.mkdirSync(dir, {recursive: true})
    }

    fs.writeFileSync(CREDENTIALS_PATH, JSON.stringify(data, null, 2))
    console.log('File written successfully')
}

function clearCredentials(){
    if(!fs.existsSync(CREDENTIALS_PATH)){
        fs.unlinkSync(CREDENTIALS_PATH)
    }
}

async function getRefreshToken(){
    const creds = getCredentials()
    if(!creds || !creds.refresh_token) return null
    try{
        const res = await axios.post(`${BASE_URL}/auth/token`, {
            refresh_token: creds.refresh_token
        })
        const newCreds = {
            ...creds,
            access_token: res.access_token,
            refresh_token: res.refresh_token
        }
        saveCredentials(newCreds)
        return res.access_token
    }catch(err){
        return null
    }
}

async function request(method, endpoint, data = null, params = null) {
    let creds = getCredentials()

    if (!creds) {
        throw new Error('Not logged in. Run: insighta login')
    }

    const makeRequest = async (token) => {
        const response = await axios({
            method,
            url: `${BASE_URL}${endpoint}`,
            data,
            params,
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-API-Version': '1'
            }
        })
        return response.data
    }

    try {
        const result = await makeRequest(creds.access_token)
        return result
    } catch(err) {
        if (err.response && err.response.status === 401) {
            const newToken = await getRefreshToken()
            if (newToken) {
                const result = await makeRequest(newToken)
                return result
            } else {
                clearCredentials()
                throw new Error('Session expired. Run: insighta login')
            }
        }
        throw err
    }
}
module.exports = {getCredentials, saveCredentials, clearCredentials, getRefreshToken, request, BASE_URL}