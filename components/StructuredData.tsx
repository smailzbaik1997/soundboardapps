export default function StructuredData() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://soundboardapps.com/#website",
        "url": "https://soundboardapps.com",
        "name": "SoundBoardApps - Meme Soundboard",
        "description": "The ultimate meme soundboard with 1000+ instant sound buttons and funny sounds. Free, unblocked sound board with instant buttons for endless entertainment.",
        "potentialAction": [
          {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": "https://soundboardapps.com/?search={search_term_string}"
            },
            "query-input": "required name=search_term_string"
          }
        ]
      },
      {
        "@type": "WebApplication",
        "@id": "https://soundboardapps.com/#webapp",
        "url": "https://soundboardapps.com",
        "name": "SoundBoardApps",
        "applicationCategory": "EntertainmentApplication",
        "operatingSystem": "Any",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://soundboardapps.com/#organization",
        "name": "SoundBoardApps",
        "url": "https://soundboardapps.com",
        "logo": "https://soundboardapps.com/logo.png",
        "sameAs": [
          "https://twitter.com/soundboardapps",
          "https://facebook.com/soundboardapps"
        ]
      },
      {
        "@type": "CollectionPage",
        "@id": "https://soundboardapps.com/#soundbuttons",
        "name": "Sound Buttons Collection",
        "description": "Collection of 1000+ instant sound buttons and funny sounds for entertainment.",
        "hasPart": [
          {
            "@type": "CreativeWork",
            "name": "Meme Soundboard",
            "description": "Collection of viral meme sounds and funny audio clips"
          },
          {
            "@type": "CreativeWork",
            "name": "Gaming Soundboard",
            "description": "Collection of gaming quotes and sound effects"
          },
          {
            "@type": "CreativeWork",
            "name": "Anime Soundboard",
            "description": "Collection of anime voice lines and sound effects"
          }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": "https://soundboardapps.com/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What is SoundBoardApps?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "SoundBoardApps is a free online meme soundboard featuring 1000+ instant sound buttons. Play funny sounds, viral memes, and sound effects instantly with just one click."
            }
          },
          {
            "@type": "Question",
            "name": "Is SoundBoardApps really free?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, SoundBoardApps is completely free to use. No registration, no ads, no hidden fees. Just instant access to 1000+ funny sounds."
            }
          },
          {
            "@type": "Question",
            "name": "Can I use SoundBoardApps at school or work?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, SoundBoardApps works in most school and office networks since it's unblocked. Our sound button clicker is designed to work anywhere."
            }
          }
        ]
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}