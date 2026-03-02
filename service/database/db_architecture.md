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