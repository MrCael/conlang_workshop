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

### Important

- Investigate occurances where an unauthorized user isn't kicked out

### Large

- Organize `README.md`
- Open source the project?
- Format for different screen sizes
- Create a new homepage (Don't do this until the entire website takes shape. That way I'll know what to include.)
- Organize `db_architecture.md`
- Make sure authentication works somehow
- Add a diagnostic panel bellow text editors

### Small

- Go over custom component names and make sure they all make sense
- Add a loading check to every page that needs to query the database
- Fix overscroll color behavior for scrollable divs
- Add a deleted indicator when projects are deleted similar to the saved indicator (and possibly a created indicator as well)
- Add a indicator that filters have changed on the project list page
- Possibly create a loading check for the parent project select
- Add error indicator when editing the database fails
- Fix bug where a sidebar link stays focused when clicking on it if it corresponds to the current page
- Reformat imports at beginning of all pages to just separate external and internal imports
- Show scroll bar when content becomes larger than max dimensions
- Fix jump when toggling sections on word generator page
- Fix sidebar text appearing on page reload when collapsed
- Indicate which form fields are necessary and which are required
- Make text across site unselectable
- Refactor project ids to be uuids
- Refactor create project modal to follow phoneme form on the word generator page
- Refactor analyzer error messages

### Features

- Add a section to the word generator that takes in predefined words and the generator will generate similar words

## Implementation

These are implimentation notes
- Notifications should be a fetch-on-open system and should be real-time when logged in