#!/usr/bin/env node
const { program } = require('commander')
const ora = require('ora')
const chalk = require('chalk')
const fs = require('fs')
const path = require('path')
const { login, logout, whoami } = require('../lib/auth')
const { request, getCredentials, BASE_URL } = require('../lib/api')
const { displayProfiles, displayProfile, displayPagination } = require('../lib/display')

program
    .name('insighta')
    .description('Insighta Labs CLI')
    .version('1.0.0')

// auth commands

program
    .command('logout')
    .description('Logout with GitHub')
    .action(async () => {
        try {
            await logout()
        } catch(err) {
            console.log(chalk.red('Logout failed:', err.message))
        }
    })
program
    .command('login')
    .description('Login with GitHub')
    .action(async () => {
        try {
            await login()
        } catch(err) {
            console.log(chalk.red('Login failed:', err.message))
        }
    })


program
    .command('whoami')
    .description('Show current user')
    .action(() =>{
      whoami()
     })
// profiles
const profiles = program.command('profiles')
    .description('Manage profiles')

    profiles
    .command('list')
    .description('List all profiles')
    .option('--gender <gender>', 'Filter by gender')
    .option('--country <country_id>', 'Filter by country ID')
    .option('--age-group <age_group>', 'Filter by age group')
    .option('--min-age <min_age>', 'Filter by minimum age')
    .option('--max-age <max_age>', 'Filter by maximum age')
    .option('--sort-by <sort_by>', 'Sort by field')
    .option('--order <order>', 'Sort order (asc/desc)')
    .option('--page <page>', 'Page number')
    .option('--limit <limit>', 'Results per page')
    .action(async (options) => {
        const spinner = ora('Fetching profiles...').start()
        
        try {
            const params = {}
            if (options.gender) params.gender = options.gender
            if (options.country) params.country_id = options.country
            if (options.ageGroup) params.age_group = options.ageGroup
            if (options.minAge) params.min_age = options.minAge
            if (options.maxAge) params.max_age = options.maxAge
            if (options.sortBy) params.sort_by = options.sortBy
            if (options.order) params.order = options.order
            if (options.page) params.page = options.page
            if (options.limit) params.limit = options.limit

            const data = await request('GET', '/api/profiles', null, params)
            spinner.stop()
            displayProfiles(data.data)
            displayPagination(data)
        } catch(err) {
            spinner.stop()
            console.log(chalk.red('Error:', err.message))
        }
    })


// to get a sungle profile
profiles
    .command('get <id>')
    .description('Get a profile by ID')
    .action(async (id) => {
        const spinner = ora('Fetching profile...').start()
        try {
            const data = await request('GET', `/api/profiles/${id}`)
            spinner.stop()
            displayProfile(data.data)
        } catch(err) {
            spinner.stop()
            console.log(chalk.red('Error:', err.message))
        }
    })

// search profiles
profiles
    .command('search <query>')
    .description('Search profiles using natural language')
    .option('--page <page>', 'Page number')
    .option('--limit <limit>', 'Results per page')
    .action(async (query, options) => {
        const spinner = ora('Searching profiles...').start()
        try {
            const params = { q: query }
            if (options.page) params.page = options.page
            if (options.limit) params.limit = options.limit

            const data = await request('GET', '/api/profiles/search', null, params)
            spinner.stop()
            displayProfiles(data.data)
            displayPagination(data)
        } catch(err) {
            spinner.stop()
            console.log(chalk.red('Error:', err.message))
        }
    })

    profiles
    .command('create')
    .description('Create a new profile')
    .requiredOption('--name <name>', 'Name of the person')
    .action(async (options) => {
        const spinner = ora('Creating profile...').start()
        try {
            const data = await request('POST', '/api/profiles', { name: options.name })
            spinner.stop()
            console.log(chalk.green('Profile created successfully!'))
            displayProfile(data.data)
        } catch(err) {
            spinner.stop()
            console.log(chalk.red('Error:', err.message))
        }
    })
// export profiles
profiles
    .command('export')
    .description('Export profiles as CSV')
    .option('--format <format>', 'Export format (csv)', 'csv')
    .option('--gender <gender>', 'Filter by gender')
    .option('--country <country_id>', 'Filter by country ID')
    .action(async (options) => {
        const spinner = ora('Exporting profiles...').start()
        try {
            const params = { format: options.format }
            if (options.gender) params.gender = options.gender
            if (options.country) params.country_id = options.country

            const axios = require('axios')
            const creds = getCredentials()

            const res = await axios({
                method: 'GET',
                url: `${BASE_URL}/api/profiles/export`,
                params,
                headers: {
                    'Authorization': `Bearer ${creds.access_token}`,
                    'X-API-Version': '1'
                },
                responseType: 'text'
            })

            const filename = `profiles_${Date.now()}.csv`
            fs.writeFileSync(path.join(process.cwd(), filename), res.data)
            spinner.stop()
            console.log(chalk.green(`Exported to ${filename}`))
        } catch(err) {
            spinner.stop()
            console.log(chalk.red('Error:', err.message))
        }
    })

program.parse(process.argv)
