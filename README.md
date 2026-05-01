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

- Organize the README
- Open source the project?
- Format for different screen sizes
- Go over custom component names and make sure they all make sense
- Create a new homepage (maybe don't do this until a significant amount of other features are implemented)
- Should page history track each page navigated to, or just current project structure?

- Page history needs updates to handle manual navigation and probably storage in database

- Possibly add a button to view all projects of the current type on the view page
- Add some kind of indication of the project path that has been taken on the project view page
    - Update the delete project button on the project view page to send to the appropriate page
- Possibly create a context to manage project information for the project list and view pages
- Reconcile setting of all last_updated_at fields in database and codebase
- Add a loading check to every page that needs to query the database
- Fix bug where if field is edited, entered, and aborted fast enough the saved icon still shows up
- Restructure the create project modal on the different project list pages to attach a new project to a parent if needed
- Possibly make a context around the view and list project pages to hold the nav history
- Add indication of what parent each sub project has on the general list page

## Implimentation

These are implimentation notes
- Notifications should be a fetch-on-open system with periodic automatic queries to simulate a real-time feel without needing WebSocket connections