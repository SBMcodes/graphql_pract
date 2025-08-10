import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

import { typeDefs } from "./schema.js";
import db from "./_db.js";

const resolvers = {
  Query: {
    games() {
      return db.games;
    },
    game(_, args) {
      return db.games.find((g) => g.id === args.id);
    },
    reviews() {
      return db.reviews;
    },
    review(_, args) {
      return db.reviews.find((review) => review.id === args.id);
    },
    authors() {
      return db.authors;
    },
    author(_, args) {
      return db.authors.find((a) => a.id === args.id);
    },
  },
  // Nested Queries Resolvers
  Game: {
    reviews(parent) {
      return db.reviews.filter((r) => r.game_id === parent.id);
    },
  },
  Author: {
    reviews(parent) {
      return db.reviews.filter((r) => r.author_id === parent.id);
    },
  },
  Review: {
    author(parent) {
      return db.authors.find((a) => (a.id = parent.author_id));
    },
    game(parent) {
      return db.games.find((a) => (a.id = parent.game_id));
    },
  },
  Mutation: {
    deleteGame(_, args) {
      db.games = db.games.filter((g) => g.id !== args.id);
      return db.games;
    },
    addGame(_, args) {
      let game = {
        ...args.game,
        id: Math.floor(Math.random() * 10000).toString(),
      };

      db.games.push(game);
      return game;
    },
    updateGame(_, args) {
      db.games = db.games.map((g) => {
        if (g.id === args.id) {
          return { ...g, ...args.edits };
        }
        return g;
      });

      return db.games.find((g) => g.id === args.id);
    },
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: {
    port: 4000,
  },
});

console.log(url);

// Example Query

// query GamesQuery($id: ID!) {
//   game(id: $id) {
//     id,
//     title,
//     platform
//   }
// }

// {
//   "id": "4"
// }

// query ReviewQuery($id: ID!) {
//   review(id: $id) {
//     id,
//     content,
//     author {
//       id,
//       name
//     },
//     game {
//       id,
//       title,
//       reviews {
//         id,
//         rating
//       }
//     }
//   }
// }

// mutation AddMutation($game: AddGameInput!){
//   addGame(game: $game) {
//     id,
//     title,
//     platform
//   }
// }

// Mutation Variable
// {
//   "game":{
//     "title":"GTA 6",
//     "platform":["PS5"]
//   },
// }

// mutation UpdateMutation($id:ID!,$edits: EditGameInput!){
//   updateGame(id:$id,edits:$edits) {
//     id,
//     title,
//     platform
//   }
// }

// {
//   "id":3,
//   "edits":{
//     "title":"Elden King"
//   },
// }
