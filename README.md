# conlang_workshop

A site with everything a conlanger could ever need

# Potential Features

## Tools/Features

These are some potential tools/features I want to add:
- To-Do List
- Roadmap
- Changelog

## UI/UX

These are some potential UI/UX fixes/features to add:
- Fix progress bar for low percentages
- Set screen to top when using the Explore Tools link on the homepage
- Add a Quick Links feature, but instead of having the links do basic creation/management tasks, have them link the user directly to a ecosystem/project, family, or language!
- Fix small glitch when editing text in the editable field component
- Fix where scroll content snaps to when content is edited on project view page

## TODO

### Large

- Organize `README.md`
- Open source the project?
- Format for different screen sizes
- Create a new homepage (Don't do this until the entire website takes shape. That way I'll know what to include.)
- Organize `db_architecture.md`

### Small

- Go over custom component names and make sure they all make sense
- Add a loading check to every page that needs to query the database
- Add indication of what parent each sub project has on the general list page, possibly the whole project path?
- Fix overscroll color behavior for scrollable divs
- Possibly move fetching project labels back to the frontend
- Refactor project structure so that languages serve the purpose of both languages and families
- Save project list filters in database
- Refactor where labels come from, just do this after refactoring project structure
- Decide on keeping sufficiently short SQL queries on one line, or having all on multiple lines
- Add a deleted indicator when projects are deleted similar to the saved indicator (and possibly a created indicator as well)
- Change the delete link in the options popover to restore when project has been deleted
- Add a deleted indicator on the project list page next to the project name when deleted filter is set

## Implimentation

These are implimentation notes
- Notifications should be a fetch-on-open system with periodic automatic queries to simulate a real-time feel without needing WebSocket connections