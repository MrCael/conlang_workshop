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

### Small

- Go over custom component names and make sure they all make sense
- Add a loading check to every page that needs to query the database
- Fix overscroll color behavior for scrollable divs
- Save project list filters in database
- Decide on keeping sufficiently short SQL queries on one line, or having all on multiple lines
- Add a deleted indicator when projects are deleted similar to the saved indicator (and possibly a created indicator as well)
- Change the delete link in the options popover to restore when project has been deleted
- Add a indicator that filters have changed on the project list page
- Possibly create a loading check for the parent project select
- Add error indicator when editing the database fails
- Make a cron job to delete unused delete operations
- Figure out what database columns need keys for searching

## Implimentation

These are implimentation notes
- Notifications should be a fetch-on-open system and should be real-time when logged in

### Dele/Restore Functionality Explanation

When a user deletes a project, that project is the cascade root for that deletion. All children have their cascade root set to that project.
When restoring a project, you restore the project in question, and any descendants that have the same cascade root id
Necessary ancestors will also be restored because an active project cannot descend from a deleted project
When restoring necessary ancestors, siblings not necessary for existence will not be restored. Just navigate directly up the parent tree until getting to the ecosystem

This creates a problem though! What if an ecosystem with multiple levels of nested children gets deleted, all children will have that ecosystem as their cascade root
Then imagine a grandchild project of that ecosytem gets restored, and it's parent and the ecosystem along with it, but the parent of the originally restored project has siblings that stay deleted.
Now imagine the ecosystem is deleted once again.
Now there is a discrepancy, there are two different sets of projects that were deleted with two different delete operations but have the same cascade root.
I guess I'll need to make a delete operations table after all gosh dang it.