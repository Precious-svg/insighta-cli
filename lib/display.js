const Table = require('cli-table3')
const chalk = require('chalk')

function displayProfiles(data) {
    if (!data || data.length === 0) {
        console.log(chalk.yellow('No profiles found.'))
        return
    }

    const table = new Table({
        head: [
            chalk.cyan('Name'),
            chalk.cyan('Gender'),
            chalk.cyan('Age'),
            chalk.cyan('Age Group'),
            chalk.cyan('Country'),
            chalk.cyan('Created At')
        ],
        colWidths: [25, 10, 6, 12, 10, 25]
    })

    data.forEach(profile => {
        table.push([
            profile.name,
            profile.gender,
            profile.age,
            profile.age_group,
            profile.country_id,
            new Date(profile.created_at).toLocaleDateString()
        ])
    })

    console.log(table.toString())
}

function displayProfile(profile) {
    const table = new Table()

    table.push(
        { 'ID': profile.id },
        { 'Name': profile.name },
        { 'Gender': profile.gender },
        { 'Gender Probability': profile.gender_probability },
        { 'Age': profile.age },
        { 'Age Group': profile.age_group },
        { 'Country': `${profile.country_name} (${profile.country_id})` },
        { 'Country Probability': profile.country_probability },
        { 'Created At': new Date(profile.created_at).toLocaleString() }
    )

    console.log(table.toString())
}

function displayPagination(data) {
    console.log(chalk.gray(`\nPage ${data.page} of ${data.total_pages} | Total: ${data.total} profiles`))
}

module.exports = { displayProfiles, displayProfile, displayPagination }