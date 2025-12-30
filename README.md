## Multivendor E-Commerce (Still In Production)

## Getting Started on testing

## First

1. install nx workshop (Version. 20.6.1), DO NOT USE THE NEW VERSION BECAUSE IT WILL NOT WORK!
2. make sure to have .env files in each services.
3. .env in each server will contain the local host server of the API gateway and frontend server
4. in this case, mine using 8000 for the gateway and the services using 6000, frontend using 3000 for user-ui and 3001 for seller-ui

## Second
1. for the .env in the main/parent folder, fill it with Imagekit,SMTP,MongoDB,Redis,JWT,Kafka and Stripe your secret keys and urls
2. activate it by typing npx nx run-many --target=serve --projects=api-gateway,auth-service,product-service,user-ui,seller-ui for the dev
3. the rest for the command line in each services is in package.json

## IMPORTANT REMINDER: THIS PROJECT STILL IN DEVELOPMENT AND MANY HAS NOT BEEN IMPLEMENTED OR FIXES JUST YET!
