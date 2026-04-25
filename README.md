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

- Add explicit indication of the project type on the project view page
- Possibly add a button to view all projects of the current type on the view page?
- Add some kind of indication of the project path that has been taken on the project view page
- Add a popup when creating a project for the user to define a title and description before navigating to the project view page
- Go over custom component names and make sure they all make sense
- Possibly create a context to manage project information for the project list and view pages
- Fix bugs with resizing text areas
- Refactor saving content in editable fields to possibly allow for an escape button to abort the edit
- Update the delete project button on the project view page to send to the appropriate page
- Autofocus first field on login and modal open
- Fix popover boxes being layered under other elements
- Reconcile last_updated_at field in database and codebase
- Don't navigate when duplicating a project
- Add a loading check to every page that needs to query the database

## Implimentation

These are implimentation notes
- Notifications should be a fetch-on-open system with periodic automatic queries to simulate a real-time feel without needing WebSocket connections