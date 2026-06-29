require('dotenv').config();
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

function seed() {
  console.log('Seeding demo data...');

  let alice = User.findByEmail('alice@example.com');
  if (!alice) {
    alice = User.create({
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
      bio: 'Full-stack developer & coffee enthusiast.'
    });
  }

  let bob = User.findByEmail('bob@example.com');
  if (!bob) {
    bob = User.create({
      username: 'bob',
      email: 'bob@example.com',
      password: 'password123',
      bio: 'Writing about tech, life, and everything in between.'
    });
  }

  const existingPosts = Post.findAll({ limit: 100 }).posts;
  if (existingPosts.length === 0) {
    const post1 = Post.create({
      title: 'Getting Started with Full-Stack Development',
      content:
        'Full-stack development means working on both the front-end and back-end of an application. ' +
        'In this post, I want to share what I learned building my first complete web app.\n\n' +
        'On the backend, you handle data, authentication, and business logic through APIs. ' +
        'On the frontend, you focus on the user experience, state management, and making everything feel smooth. ' +
        'The hardest part for me was learning to think about both sides at once: how a change in your database schema ' +
        'ripples all the way up to what a user sees on the screen.\n\n' +
        'My advice for beginners: start small. Build a single feature end-to-end, like a login form that actually ' +
        'talks to a real database, before trying to build something huge. You will learn more from that one feature ' +
        'than from days of reading documentation.',
      author_id: alice.id
    });

    const post2 = Post.create({
      title: 'Why I Switched to SQLite for Side Projects',
      content:
        'For years I reached for Postgres or MySQL by default, even on tiny side projects that only I would ever use. ' +
        'Lately I have switched to SQLite for almost everything, and it has made my life so much easier.\n\n' +
        'There is no separate server to install, configure, or keep running in the background. The entire database ' +
        'is just a file, which makes backups as simple as copying that file somewhere safe. For small to medium ' +
        'projects, performance is excellent, especially with write-ahead logging enabled.\n\n' +
        'Of course, if you are building something that needs to scale to many concurrent writers, you will eventually ' +
        'want something else. But for prototypes, hobby projects, and even many production apps, SQLite is criminally ' +
        'underrated.',
      author_id: bob.id
    });

    const post3 = Post.create({
      title: 'Designing REST APIs That Don\'t Make You Cry Later',
      content:
        'A good REST API design pays dividends for years. A bad one creates work for everyone who has to use it, ' +
        'including future you.\n\n' +
        'A few rules I try to follow: use nouns for resources and HTTP verbs for actions, so /posts with GET, POST, ' +
        'PUT, and DELETE rather than inventing endpoints like /createPost or /deletePost. Always version your API if ' +
        'you expect it to change. Return consistent error shapes so the frontend can handle failures predictably.\n\n' +
        'Most importantly: write the kind of error messages you would want to receive at 2am while debugging a ' +
        'production issue. Future you will thank present you.',
      author_id: alice.id
    });

    Comment.create({ content: 'This is such a helpful breakdown, thanks for sharing!', post_id: post1.id, author_id: bob.id });
    Comment.create({ content: 'Totally agree about starting small. Wish I knew this earlier.', post_id: post1.id, author_id: alice.id });
    Comment.create({ content: 'SQLite + WAL mode really is underrated for small apps.', post_id: post2.id, author_id: alice.id });
    Comment.create({ content: 'Great points on consistent error shapes, that saved me so much time once I started doing it.', post_id: post3.id, author_id: bob.id });
  }

  console.log('Seed complete.');
  console.log('Demo accounts:');
  console.log('  alice@example.com / password123');
  console.log('  bob@example.com / password123');
}

seed();
