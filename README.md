# Shopify App Template - Node

All new BOA Ideas apps should be based on this template.
Every new Github repository will be opened with this repo as a template (to allow pulling new features from the template to existing apps)

## Basic structure

The root directory is for development environment, extensions and connection to the app on Shopify partner's dashboard - Not for business logic.

The src directory is the app's business logic. That's what runs on the server (after transpilation). For extension only apps (no server), you can delete this directory altogether. Inside the src you have a frontend directory - That's only for the embedded app pages. If your app is not embedded or if you don't have any back office UI - you don't need to touch it.

## Getting started

You'll always start from cloning a Github repository containing the template's code. To start the dev environment follow the steps:

1. Run `nvm use` in the root directory and make sure you're using the node version specified in the `.nvmrc` file.
2. Run `npm install` in the root directory (this will set a local shopify CLI instance for this app).
3. Run `npm install` in the src directory (for apps that requires servers).
4. Create a `.env` file in the src directory (based on `src/example.env`).
5. Change the {DB_NAME} in the MySQL connection string in the DATABASE_URL env variable.
6. Run `npm run prisma migrate dev` to create the local database with the tables and generate the Prisma client.
7. Run `npm install` in the src/frontend directory (only if you performed step 2).
8. Run `npm run init` in the root directory to either create a new app or connect to an existing app. If you already have a local `shopify.app.\*.toml` file you can run `npm run connect` to use it.
9. Run `npm run dev` in the root directory to start the development environment.

## Conventions

- All files names should be in kabab-case (except React components in `src/frontend`).
- All imports and exports should be using a `index.ts` file in each folder **except from controllers**.
- All routes should be grouped under an Express Router in the `src/routes` folder. Each route should be written as described in the Features - Routes section.
- All route handlers of a specific route (`src/routes/example-router.ts`) should be defined in `src/handlers/example-router-handler.ts` with the custom BoaRouteRequest and BoaRouteResponse types. Handlers job is to define a logKey and subservice, retrieve relevant session and invoke controllers
- Routes should use handlers, handlers should use sessions and controllers.
- All webhooks handlers should be defined in `src/handlers/webhooks-handlers.ts`.
- All webhooks subscriptions should be defined in the handlers object in `src/webhooks.ts`. Don't make any other changes to the file.
- Most types should be defined in `src/types` directory.
- All cron jobs should be defined in the commands array in `src/commands/commands.ts.
- All global constants should be defined in `src/constants.ts` using SCREAMING_CASE.
- All variables should be camelCased.
- All graphql queries in mutations strings should be defined in `services/shopify/graphql` folder.
- All external API calls should be done with the monitored axios instance found in `src/libs/axios/monitoredAxios.ts`.
- Avoid using default exports
- Use the built-in error handling logic as much as possible
- All env variables should be used only via the `config` helper function defined at `src/utils/config.ts`.
- Don't install packages in the root directory unless it's used in the `extensions` directory.
- Avoid using the Shopify REST API, use Shopify Graphql API
- In the scope of HTTP requests, prefer throwing a `HttpException` exported from `src/exceptions/index.ts`.
- If a function accepts a session object as a param, it should be the first argument of the function.
- Always use React tanstack query in extensions and embedded pages to handle loading, caching etc.
- Always keep the main app toml `shopify.app.toml` file up-to-date with the production app's information.
- Don't delete the example.env file and keep it up to date
- Always validate requests with body (using Zod) and use strictObject as much as possible

## Features

### Database

The template uses Prisma.js as ORM. The prisma schema can be fount under `src/libs/prisma` where you can find the base session model. **DO NOT MODIFY THIS MODEL** it's being used by the session storage (see "What are sessions").

If you wish to create/modify custom tables you should do it in the schema.prisma file and run `npm run prisma migrate dev` in the src folder. **Don't make any manual changes to the migrations files.** Every change should be done in the schema.prisma file and have a new migration created for it.

To use the prisma client you should import the `db` variable from `src/db.ts`. This file contains the Prisma client singleton object. **You should never create your own new instance of the Prisma client.** The prisma variable is a "clean" instance passed in to the session storage adapter (see "What are sessions"). The db variable is the instance you should be using, it has a built in integration to Datadog (see "Logs").

#### What are sessions?

Sessions are basically shop installs. Every time a shop installs your app it becomes a session in the database and the access token (created during the OAuth installation process) is used to authenticate calls to Shopify's API.

The session storage is managed separately from the custom tables as explained in the Shopify App object section. All interactions with sessions should be via the functions defined at `src/session.ts` file (don't query a session directly from the db using the prisma client).

### Shopify App object

The main config object defining everything about the integration with Shopify. This is a singleton defined at `src/shopify.ts`. Don't make any changes to this file.

### The index.ts file

This is the entry point of the application. It defines the express server, routes (with middlewares) and error handling.

- OAuth - There are 2 routes starting with `shopify.config.auth` for the OAuth process. It runs every time a shop is trying authenticate (either on install, update scopes or manually). The middlewares also takes care of handling the session in the database (creating or refreshing the record) and registering webhooks. If you ever want to refresh the authentication (due to change in scopes that didn't apply automatically or webhooks registration after installation) all you need to do is when you're at the embedded home page, navigate (add url in the browser) to the `shopify.config.auth` (should be `/api/auth`) and it will take care of everything for you.
  Note that if you're working locally with a tunnel url, webhooks doesn't automatically update to the new url if you close and open a new tunnel (`npm run dev`). In that case, navigate to `/api/auth` and it will refresh the webhooks configuration (callback url) to your new tunnel URL.
- Webhooks - All webhooks are directed to the same endpoint - `shopify.config.webhooks.path` (should be `/api/webhooks`). This endpoint **must be above the express.json middleware** (it expects the body to be a stream, not a json object). It also has a unique logging middleware.
- Logger - all routes with a `/api` prefix is automatically passed to the apiLogger middleware. Don't have an api route above this middleware (you should always use the logs).
- Authenticated api routes - passes through shopify's middleware `validateAuthenticatedSession`. Every API call that has AppBridge's auth headers (every call from the embedded pages, admin extensions or checkout UI extensions). The cors middleware is in place to allow the api calls from the extensions (which is served from `extensions.shopifycdn.com`) to pass.
- The fallback (/\*) route - Used for the frontend pages (and explained under in the "Frontend (embedded) section). Because we use this template for multiple apps, we have a placeholder in place to inject the current app's API key.

### Error handling

The template has multiple mechanisms for handling errors.

- Express's error handling middleware at the end of the `src/index.ts` file handles all exceptions (synchronous and asynchronous thanks to the route's handlers explained in the "Routes" section).
- The `returnErrorResponse` util function that catches every kind of error we have and returns a unified formatted error response.
- The `commandHandler` that handles both logs and error handling for cron jobs.
- Unhandled rejection and exception listeners to log every error that tried to get away (You should never reach to this point).

The template also has custom exceptions you should use for additional context. Those can be found in `src/exceptions` folder.

- `HttpException` - For the context of Http requests. Allows you to specify http status codes that will be catched by `returnErrorResponse` and returned to the client.

### Routes

All new routers should be defined in the `src/routes` folder, each router in a separate file. To define routes in a router just add to the routes array according to the type definition. You specify the method (get, post, etc.), path relative to the router's definition in the index.ts file, middlewares (for specific routes in the router) and the handler that should be imported from a file in the handlers directory you created for this router (one handler for every router). Once you defined your routes in the routes array, you should change the router name in the export. The routes array will be passed to a registerRoutes wrapper function that handles error handling automatically - don't change this at all.
Export your router from the `src/routes/index.ts` file and import it in the `src/index.ts` file where you should place it in the correct position (make sure you're under and over the relevant middlewares).

All routes should only invoke a handler.

For routes that have body (Post, Put, etc.) define a Zod schema and create the type from it using `z.infer` (see example in `src/types/example-router.types.ts`)

### Zod

The template contains a built-in support for Zod. Use the `validateBody` middleware and pass in the schema to validate incoming requests with body (Post, Put, etc.).
You can also use Zod to validate responses from external API calls.

### Webhooks

To register a webhook you should add the topic (key) and handler (value) in the handlers object in `src/webhooks.ts`. The handler will expect the body (which you should type using the rest types) as the first param and the shop domain (string) as the second.
Don't make any other changes in the file.
All webhooks handlers should be defined in one handler file in `src/handlers/webhooks-handlers.ts`.
Webhooks are registered with the current app url (so in dev it changes every time you run `npm run dev`) and only via the OAuth process. So if you already installed your app and you want to change the webhook's url (to your current tunnel url) or add a new webhook subscription - go the the embedded app page and navigate to the `shopify.config.auth` (should be `/api/auth`) route. See "index.ts - OAuth" for more details.

### Handlers

There are 2 types of handlers:

- Webhook handlers - Expects a body (webhook payload) which you should type using the `src/types/shopify.rest.types.js` file and an optional shop domain param if you need to get a session for example.
- Route handlers - Expects a BoaRouteRequest and BoaRouteResponse params. The handler should set a relevant logKey and subservice that will be used to search for logs in Datadog (so the resource id is a good choice for example).

Handler's job is to invoke controller methods with the relevant data (so fetch the session in the handler if needed and pass it to the controller).

### Controllers

Controllers holds the business logic of the app. They should be divided by domains (orders, products, etc).
A controller can serve multiple routes or webhooks.
A controller method is about data. It should accept as params the raw data it needs to function and return data representation. it doesn't need to handle the request or response objects at all.

### Services

Services are kind of controllers but for specific systems. For example - mail service, gateways etc.
Shopify is not an external service but it holds a lot of basic functionality (specifically graphql) so we decided to define it also as a service.

### Commands

Cron jobs that needs to be execute at specific, recurring timings.
You should define your jobs in the `src/commands/commands.ts` file inside the commands array according to the docs at the top of the file.
The command should call a command handler (`src/handlers/commands-handler.ts`) similar to how routes and webhooks works.
The commands array is passed through a wrapper function that invokes the commandHandler to handle logs and error handling just like routes and webhooks work.

### Logs

The template is connected to Datadog as a logging provider. It contains all the implementation and to use it properly, all you need to do is follow the conventions.

The implementation is defined in `src/datadog.ts`. This file exports a `dd` function you can use to manually log stuff that is not automatically logged in the implementation. The logs are sent to datadog only in production mode. If you want to see the logs locally, set the local USE_LOCAL_LOGS env variable to true. The template's wrappers (api routes, webhooks and commands) also creates the trace id for that call which will be shared automatically for all everything that is logged during the process, a numerator to help us keep track of the correct order of logs when viewing it in Datadog and a logKey and subservice which are human-readable params we can use to group logs (this allows us, when used correctly to see all logs about a specific order for example (if everything we do to this order has the logKey set to the order id for example)). **It's the developer's responsibility to make sure the logs are readable, searchable, usable and informative!**

Every api route should be places under the `apiLogger` middleware. This middleware logs every incoming request and the response details for that request. If you have an endpoint without the /api prefix you are responsible for logging everything manually (or adding another logging middleware).

Cron jobs are also automatically logged thanks to the command handler defined in `src/commands/command-handler.js` using the same logic.

When you use the graphql util function exported from `src/services/shopify/graphql` folder you'll have logs for every request with its details and the response automatically logged.

When making external API calls (not to Shopify) use monitored axios instance found in `src/libs/axios/monitoredAxios.ts` to have the same functionality.

If for some (justified and approved) reason you're making API calls not via these functions, make sure you manually log it using the dd function.

### Retry

The template has a built-in retry mechanism. You have comprehensive documentation in `src/utils/retry.ts` file.
Monitored axios doesn't use it by default. You can use monitoredAxiosWithRetry instance to retry on all failed requests or you can define your own retry logic as explained at the top of the `src/libs/axios/monitoredAxios.ts` file.

### Shopify Graphql API

The template have a wrapper around making Shopify graphql api calls defined at `src/services/shopify/graphql/graphql.ts`. It has a built-in retry, logging and TS support for all queries and mutations. You should always use this wrapper (and pass in the generic for the query\mutation you're using). In order to be able to return a consistent format for all possible operations, ALWAYS alias the top level of the query\mutation with "result" as explained in the `queries.ts` and `mutations.ts` files in the same folder.
Always make sure to return userErrors (and alias the errors object to userErrors if needed) and return the message field from it (the wrapper will throw this as the exception message)

### Mails

The template has a built-in integration to mailgun under `src/services/mail/mailgun`. All you need to do is to provide the env variables used in that file.

### Typescript Support

The templates has a 100% typescript support.
Use the type keyword when importing types.
When you create a PR the tsc must finish successfully or the PR will be rejected

#### API

##### Graphql Api Schema

Write all your queries and mutations in the corresponding files in `src/services/shopify/graphql` folder and prefix each query string with `#graphql` as the docs in those files says. Once you do that, you can run the command `npm run graphql-codegen` in the src directory and the types for that query\mutation + variables will be automatically created in `src/types/generated` directory. If you named your query ABC you'll see 2 relevant types in that file: ABCQuery (which you should pass as a generic to the graphql function wrapper) and ABCQueryVariables (which you should use to type the variables before you pass them to the graphql function wrapper). If ABC is a mutation the name would be ABCMutation respectively.

The codegen works based on the configurations found in `src/.graphqlrc.ts` and it generates 2 folders (admin and storefront), each with 3 files in the `src/types/generated` directory:

- admin-`api-version`.schema.json - The json schema for the entire API
- admin.types.d.ts - Utils types for the admin API
- admin.generated.d.ts - The actual types for you queries and mutations defined in the `src/services/shopify/graphql` directory. Only those with the `#graphql` prefix.
  Same goes for the storefront files

We also have one "hack". Due to a conflict between one of the settings in the tsconfig file and how the codegen works, we need to manually add a `.js` extension to the admin types import in the generated file. So every time the codegen is done, the file `src/ts-handle-d-files.js` runs and makes this fix automatically.

##### Rest Api

Shopify doesn't have proper types for REST so the template has it's own version of it. You can find the types in `src/types/shopify.rest.types.ts`. It's far from perfect so every time you need to use it and have some additions or fixes, please submit them as a PR to the template for other developers to have it as well. That being said, Don't use the REST Api at all (you'll still need those types for the webhooks payloads).

#### Routes

All routes should use the custom generic type for request (BoaRouteRequest) and response (BoaRouteResponse) found in `src/types/routes.types.ts`. The route handlers will expect those types as params for req and res.

#### Webhooks

The webhook handler you pass in to the handlers object expects a body (webhook payload) which you should type using the `src/types/shopify.rest.types.js` file and an optional shop domain param if you need to get a session for example.
You need to type it only in the handler file and you'll have the payload passed in automatically.

## Frontend (embedded)

The `src/frontend` directory is used **only** for embedded pages. It's a React application (root is `src/frontend/index.tsx`) with file based routing (every file in the `src/frontend/pages` directory automatically becomes a route).
If you have multiple pages, make sure to update the navigation menu in `src/frontend/App.tsx`.
Use React's conventions in this directory (naming, file separation, etc.).
The template uses Vite and on dev mode it takes over all routing. For every route you don't want vite to catch (backend routes) you should add a matching regex to the server's proxy configurations in `src/frontend/vite.config.ts`.
The frontend directory also have a vite plugin to handle the shopify-api-key in dev mode. That's defined in `src/frontend/plugins/replace-shopify-api-key.ts`

## Linting and Formatting

The template is using Biome.js as its primary linter and formatter. You should install the [VSCode extension](https://marketplace.visualstudio.com/items?itemName=biomejs.biome).
Consider enabling formatting on save. You have built-in commands in the root directory for linting (`npm run lint`) and linting with automatic safe fixed (`npm run lint-fix`). When you create a PR this will be enforced.

## Build files

There are some files required for the template to work as we wanted to. You should never make changes to those files without a specific approval.

- `src/.graphqlrc.ts` - This will change every 3 month with the new API version.
- `src/ts-handle-d-files.js` - Explained under "Typescript Support - Graphql Api Schema"
- `src/gulpfile.js` - The Shopify's frontend template doesn't have a TS support so that's a manual fix we had to do
- `src/shopify.web.toml` - This file signals the backend directory
- `src/frontend/shopify.web.toml` - This file signals the frontend directory
- `src/frontend/plugins/replace-shopify-api-key.ts` - Replacing the placeholder with the current API key in dev mode in the frontend directory

## Pulling updates in the template to existing codebases

Every project that was initially created using the template can pull updates made in the template since the last time the template and your project were in line.
In your project's root directory run (just for the first time for every local instance) the command `npm run template:fetch` to add the template as a remote.
Once you have the additional remote your can run `npm run template:pull` any time you want to pull the latest updates.
If there are conflicts you can resolve it as you see fit, take into consideration both the project's functionality and the importance of the incoming changes.
