import React from "react";

import { Hero } from "./hero";
import { Tools } from "./tools";
import { Showcase } from "./showcase";
import { CTA } from "./cta";
import { AboutCreator } from "./aboutCreator";

export function Homepage() {
    return (
        <>
            <Hero />
            <Tools />
            {/* <Showcase /> */}
            <CTA />
            {/* <AboutCreator /> */}
        </>
    );
}

/*
    The homepage definitely needs some work...
    


    Sections to make later:
    - Showcase (show off some conlangs made with the app, maybe with a little interview with the creator of each one)
    - Featured articles (link to some of the best articles on the blog)
    - About the creator (a little blurb about me and why I made this app)

    - Testimonials (quotes from users about how the app has helped them in their conlanging journey) * AI Generated *
    - FAQ (answer some common questions about the app and conlanging in general) * AI Generated *
    - Contact (a way for users to get in touch with me, maybe a form or an email address) * AI Generated *



    I really want to emphasize how this site makes conlanging accessible even for the very beginners,
    and those who don't want to need a subscription to use the integrated tools.

    Also, I would love to clearly explain the big differences between free and paid tools (possibly, maybe not a good idea?)

    It might be nice to showcase how the site facilitates the creative process for beginners who just need information and the basics,
    and for the most advanced who can make use of the full capabilities of the tools.



    I would love to emphasize the community aspect of the the site as well,
    and make it a place where conlangers can share their work, get feedback, and collaborate on projects together.

    In my dreams, this is the official conlanging website. I want to start strong towards that goal by emphasizing the community features,
    and hopefully getting established conlangers involved.
*/