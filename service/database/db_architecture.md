# Conlang Workshop Database Architecture

## Database - conlang_workshop_db

Here is where important information about the database resides

### Functions

Name: update_updated_at_column
Return Value: trigger
Description: updates the `updated_at` column of the current table with the current timestamp whenever a row is edited

## Tables

Here is where important information about all tables resides

### cw_users

#### RLS Policies

Policy Name: user_is_active
Condition: `id = current_setting('app.user_id')::uuid`
Backend Needs: Define current user

#### Keys and Indexes

Name: cw_users_pkey
Associated Column: id

Name: cw_users_username_key
Associated Column: username

Name: cw_users_email_key
Associated Column: email

#### Triggers

Name: set_updated_at
Function: update_updated_at_column

### cw_refresh_tokens

#### RLS Policies

Policy Name: user_is_active
Condition: `user_id = current_setting('app.user_id')::uuid`
Backend Needs: Define current user

#### Keys and Indexes

Name: cw_refresh_tokens_pkey
Associated Column: id
Type: Primary Key

Name: unique_token_hash
Associated Column: token_hash
Type: Unique Index

Name: cw_refresh_tokens_user_id_fkey
Associated Column: user_id
Type: Foreign Key

Name: refresh_tokens_expires_at
Associated Column: expires_at
Type: Index

#### Triggers

Name: 
Function: 

### cw_projects

I NEED TO UPDATE THIS SECTION TO REFLECT CHANGES IN THE DATABASE

#### Columns

- id: ID of the project
- owner_id: ID of project owner
- type: Defines what type of project (Project, family, language, or dialect. Represented by integers 1, 2, 3, and 4 respectively. Defaults to 1.)
- parent_id: ID of parent project (Only applies to families, languages, and dialects. Defaults to 1.)
- title: Title of project
- descriiption: Description of project
- pinned: Defines whether or not the project is pinned (defaults to false)
- visibility: Defines public visibility of project (Private, intive-only, or public. Represented by integers 1, 2, and 3 respectively. Defaults to 1.)
- create_timestamp: The timestamp at which the project was created
- created_by_id: The ID of the user who created the project
- last_updated_timestamp: The timestamp at which the project was last updated
- last_updated_by_id: The ID of the user who last updated the project
- deleted: Defines whether or not the project is deleted (defaults to false)
- deleted_timestamp: The timestamp at which the project was deleted (defaults to null)
- deleted_by_id: The ID of the user who deleted the project (defaults to null)

#### RLS Policies

Policy Name: owner_is_active
Condition: `owner_id = (current_setting('app.user_id'::text))::uuid`
Backend Needs: Define current user

#### Keys and Indexes

Name: cw_projects_pkey
Associated Column: id

Name: cw_projects_owner_id_fkey
Associated Column: owner_id

#### Triggers

Name: 
Function: 






### TABLE_TEMPLATE

#### RLS Policies

Policy Name: 
Condition:
Backend Needs:

#### Keys and Indexes

Name: 
Associated Column: 

#### Triggers

Name: 
Function: 