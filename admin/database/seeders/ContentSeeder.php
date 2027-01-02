<?php

namespace Database\Seeders;

use App\Models\Certification;
use App\Models\CopyEntry;
use App\Models\Profile;
use App\Models\Project;
use App\Models\SkillGroup;
use Illuminate\Database\Seeder;

class ContentSeeder extends Seeder
{
    /**
     * Seed konten awal dari hasil export src/data/* + src/i18n.tsx.
     * Idempotent: tidak menimpa/menggandakan data yang sudah ada.
     */
    public function run(): void
    {
        $dir = database_path('seeders/data');

        $read = fn (string $file) => json_decode(file_get_contents($dir.DIRECTORY_SEPARATOR.$file), true, flags: JSON_THROW_ON_ERROR);

        if (Profile::query()->doesntExist()) {
            $profile = $read('profile.json');
            Profile::query()->create([
                'name' => $profile['name'] ?? '',
                'username' => $profile['username'] ?? null,
                'roles' => $profile['roles'] ?? [],
                'tagline' => $profile['tagline'] ?? null,
                'location' => $profile['location'] ?? null,
                'status' => $profile['status'] ?? null,
                'about' => $profile['about'] ?? [],
                'email' => $profile['email'] ?? null,
                'github' => $profile['github'] ?? null,
                'linkedin' => $profile['linkedin'] ?? null,
                'whatsapp' => $profile['whatsapp'] ?? null,
            ]);
        }

        if (Project::query()->doesntExist()) {
            foreach ($read('projects.json') as $i => $p) {
                Project::query()->create([
                    'name' => $p['name'],
                    'description' => $p['description'] ?? null,
                    'problem' => $p['problem'] ?? null,
                    'solution' => $p['solution'] ?? null,
                    'result' => $p['result'] ?? null,
                    'language' => $p['language'] ?? null,
                    'demo' => $p['demo'] ?? null,
                    'download_url' => $p['download_url'] ?? null,
                    'platform' => $p['platform'] ?? 'web',
                    'repo' => $p['repo'] ?? null,
                    'thumbnail' => $p['thumbnail'] ?? null,
                    'featured' => (bool) ($p['featured'] ?? false),
                    'sort_order' => $i,
                ]);
            }
        }

        if (SkillGroup::query()->doesntExist()) {
            foreach ($read('skills.json') as $i => $g) {
                SkillGroup::query()->create([
                    'category' => $g['category'],
                    'skills' => $g['skills'],
                    'sort_order' => $i,
                ]);
            }
        }

        if (Certification::query()->doesntExist()) {
            foreach ($read('certifications.json') as $i => $c) {
                Certification::query()->create([
                    'title' => $c['title'],
                    'issuer' => $c['issuer'] ?? null,
                    'year' => $c['year'] ?? null,
                    'category' => $c['category'] ?? null,
                    'link' => $c['link'] ?? null,
                    'image' => $c['image'] ?? null,
                    'sort_order' => $i,
                ]);
            }
        }

        foreach ($read('copy.json') as $entry) {
            CopyEntry::query()->firstOrCreate(
                ['key' => $entry['key']],
                [
                    'group' => $entry['group'],
                    'id_text' => $entry['id_text'],
                    'en_text' => $entry['en_text'],
                ],
            );
        }
    }
}
