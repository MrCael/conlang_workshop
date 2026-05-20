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

- Organize the README
- Open source the project?
- Format for different screen sizes
- Create a new homepage (maybe don't do this until a significant amount of other features are implemented)

### Small

- Go over custom component names and make sure they all make sense
- Possibly create a context to manage project information for the project list and view pages
- Reconcile setting of all last_updated_at fields in database and codebase
- Add a loading check to every page that needs to query the database
- Fix bug where if field is edited, entered, and aborted fast enough the saved icon still shows up
- Restructure the create button on the different project list pages to attach a new project to a parent if needed
- Add indication if what parent each sub project has on the general list page
- Refactor create project modal to allow user to select type when on the project list page
- Fix overscroll color behavior for scrollable divs
- Possibly move fetching project labels back to the frontend
- Change the `type` column to `type_id` and add a `type_name` column to the get projects query that is not kept explicitly within the database
- Remove the wierd jumping when clicking on tabs on the project view page
- Fix how the create project modal and endpoints handles child creation
- Refactor project structure so that languages serve the purpose of both languages and families
- Redocument functions in the `endpoints.js` file
- Edit the `createProjectApi` function to take in a single parameter with all necessary data instead of a parameter for each data point

## Implimentation

These are implimentation notes
- Notifications should be a fetch-on-open system with periodic automatic queries to simulate a real-time feel without needing WebSocket connections