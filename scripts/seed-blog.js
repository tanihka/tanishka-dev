import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env.local manually
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env.local');

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      const value = valueParts.join('=');
      if (key && value) {
        process.env[key.trim()] = value.trim();
      }
    }
  });
}

const BlogSchema = new mongoose.Schema({
  title: String,
  content: String,
  slug: { type: String, unique: true },
  mediumUrl: String,
  tags: [String],
  createdAt: { type: Date, default: Date.now },
});

const content = `In this post, I'll walk through the complete process of setting up a wildcard SSL certificate on Nginx, sharing some tips and troubleshooting insights I picked up along the way. If you're looking to secure your root domain and all its subdomains, this guide is for you!

## 1. Why Use a Wildcard SSL Certificate?

A wildcard SSL certificate provides secure encryption for a root domain (like xyz.com) and all its subdomains (*.xyz.com). This is a practical choice if you plan to host multiple subdomains but don't want to manage separate certificates for each one.

## 2. Generating a Certificate Signing Request (CSR)

To obtain your SSL certificate, the first step is generating a CSR file, which contains information about your website and organization.

Command: Run the following command to create the CSR and private key:

    openssl req -new -newkey rsa:2048 -nodes -keyout xyz.key -out xyz.csr

Details to Fill: When prompted, you'll need to provide details such as country, state, organization, and Common Name (use *.yourdomain.com for the wildcard).

- Country Name (C): Your country code, e.g., IN
- State or Province (ST): e.g., Delhi
- Locality Name (L): e.g., New Delhi
- Organization (O): Your organization name, e.g., xyz pvt ltd
- Organizational Unit (OU): e.g., IT Department
- Common Name (CN): Your domain, such as *.xyz.com for the wildcard CSR, and xyz.com for the non-wildcard CSR.

## 3. Submitting the CSR for a Wildcard Certificate

After generating the CSR file, upload it to your SSL certificate provider's portal. Choose options for both your root domain and wildcard subdomains if you want coverage for both xyz.com and *.xyz.com.

## 4. Domain Control Validation (DCV)

To confirm that you control the domain, the SSL provider will usually ask you to complete Domain Control Validation (DCV). This can be done in multiple ways:

DNS Verification: To confirm domain ownership, DNS verification involves adding specific TXT records to your DNS settings:

1. Log into your DNS management portal (Azure DNS, Cloudflare, etc.).
2. Add TXT Records provided by the SSL provider.
3. Validate Ownership by waiting for the DNS records to propagate, then initiate verification from your SSL provider's dashboard.

Email Verification: Verify ownership via an email sent to admin emails like admin@yourdomain.com.

## 5. Downloading and Preparing the Certificate

After validation, download the certificate files. You'll generally receive a PEM or X.509 certificate. If given in PKCS7 format, convert it to PEM as follows:

    openssl pkcs7 -print_certs -in certificate.p7b -out ssl_bundle.crt

Ensure the certificate includes the complete chain by concatenating any intermediate certificates provided.

## 6. Configuring Nginx with the SSL Certificate

Once you have the .crt and .key files:

Edit your Nginx Configuration: Open the configuration file for your domain.

    sudo nano /etc/nginx/sites-available/yourdomain.conf

Add SSL Directives:

    server {
        listen 443 ssl;
        server_name xyz.com *.xyz.com;

        ssl_certificate /path/to/ssl_bundle.crt;
        ssl_certificate_key /path/to/xyz.key;

        # Optional additional SSL settings for security
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;

        # Other server directives...
    }

Test and Reload Nginx: Run a configuration test before restarting.

    sudo nginx -t
    sudo systemctl reload nginx

## 7. Troubleshooting Common Issues

PEM_read_bio_X509 Errors: If you encounter PEM_read_bio_X509() failed, check that your .crt file is in the correct PEM format. Convert PKCS7 to PEM if needed.

Certificate Chain Issues: If browsers report issues with the certificate chain, ensure that the .crt file contains intermediate certificates. You can concatenate them like this:

    cat intermediate.crt >> ssl_bundle.crt

Testing SSL Configuration: Use SSL Labs' SSL Test to verify that your server setup is secure and the certificate chain is correctly installed.

## 8. Final Steps and Best Practices

Regularly Update and Test: Certificates expire, so plan for renewals and test your SSL setup periodically.

## Conclusion

With these steps, you should be well on your way to securing your website and its subdomains. Configuring SSL can be daunting, but having a wildcard certificate simplifies securing multiple subdomains, ensuring a safe experience for your users across all your services.`;

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI not found in .env.local');
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB Atlas');

    const Blog = mongoose.model('Blog', BlogSchema);

    const title = 'How to Set Up and Troubleshoot Wildcard SSL Certificates on Nginx';
    const slug = 'how-to-set-up-and-troubleshoot-wildcard-ssl-certificates-on-nginx';

    const existing = await Blog.findOne({ slug });
    if (existing) {
      console.log('📝 Blog already exists, updating...');
      existing.title = title;
      existing.content = content;
      await existing.save();
      console.log('✅ Blog updated: ' + title);
    } else {
      await Blog.create({ title, slug, content, tags: ['nginx', 'ssl', 'devops'], createdAt: new Date('2024-11-14') });
      console.log('✅ Blog created: ' + title);
    }

    // Add more blogs
    const blogs = [
      {
        title: 'Understanding the Basics: Authentication vs. Authorization',
        slug: 'authentication-vs-authorization',
        mediumUrl: 'https://medium.com/@yourusername/auth-basics',
        tags: ['authentication', 'security', 'backend'],
        createdAt: new Date('2024-10-20')
      },
      {
        title: 'The Power of JWT: Implementation and Behind-the-Scenes Magic',
        slug: 'jwt-implementation-guide',
        mediumUrl: 'https://medium.com/@yourusername/jwt-guide',
        tags: ['jwt', 'authentication', 'nodejs'],
        createdAt: new Date('2024-09-15')
      },
      {
        title: 'Understanding Caching in the Backend: A Deep Dive',
        slug: 'caching-deep-dive',
        mediumUrl: 'https://medium.com/@yourusername/caching-guide',
        tags: ['caching', 'performance', 'backend'],
        createdAt: new Date('2024-08-10')
      }
    ];

    for (const blog of blogs) {
      const exists = await Blog.findOne({ slug: blog.slug });
      if (exists) {
        console.log(`📝 Blog exists: ${blog.title}`);
      } else {
        await Blog.create(blog);
        console.log(`✅ Blog created: ${blog.title}`);
      }
    }

    console.log('');
    console.log('✅ Blogs seeding completed!');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

seed();
